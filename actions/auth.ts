'use server'

import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { AuthActionState } from '@/types/auth'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD_LENGTH = 8

function getString(formData: FormData, key: string): string {
  const value = formData.get(key)
  return typeof value === 'string' ? value.trim() : ''
}

async function getSiteOrigin(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '')
  if (configured) return configured
  const headerStore = await headers()
  const origin = headerStore.get('origin')
  if (origin) return origin
  const host = headerStore.get('x-forwarded-host') ?? headerStore.get('host')
  const protocol = headerStore.get('x-forwarded-proto') ?? 'http'
  return host ? `${protocol}://${host}` : 'http://localhost:3000'
}

function mapAuthError(message: string): string {
  const lower = message.toLowerCase()
  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please try again.'
  }
  if (lower.includes('email not confirmed')) {
    return 'Please confirm your email address before logging in. Check your inbox for the confirmation link.'
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'An account with this email already exists. Try logging in or resetting your password.'
  }
  if (lower.includes('same password')) {
    return 'Your new password must be different from your current password.'
  }
  if (lower.includes('password should be at least')) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Too many attempts. Please wait a moment and try again.'
  }
  if (lower.includes('provider is not enabled') || lower.includes('unsupported provider')) {
    return 'Google sign-in is not enabled for this app yet. Please use email and password instead.'
  }
  return message || 'Something went wrong. Please try again.'
}

const OAUTH_NEXT_COOKIE = 'ssb_oauth_next'

export async function googleSignInAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const next = getString(formData, 'next')
  const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard'
  const origin = await getSiteOrigin()

  // Keep redirectTo free of query params so it matches the Supabase redirect allowlist.
  // The safe destination is restored from this short-lived cookie in /auth/confirm.
  const cookieStore = await cookies()
  cookieStore.set(OAUTH_NEXT_COOKIE, safeNext, {
    httpOnly: true,
    sameSite: 'lax',
    secure: origin.startsWith('https://'),
    path: '/',
    maxAge: 600,
  })

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${origin}/auth/confirm`,
    },
  })

  if (error || !data.url) {
    return {
      status: 'error',
      message: mapAuthError(error?.message ?? 'Unable to start Google sign-in.'),
    }
  }

  // ``redirect`` is called outside try/catch so Next.js can handle the redirect.
  redirect(data.url)
}

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = getString(formData, 'email').toLowerCase()
  const password = getString(formData, 'password')
  const next = getString(formData, 'next')

  if (!email || !EMAIL_PATTERN.test(email)) {
    return { status: 'error', message: 'Enter a valid email address.' }
  }
  if (!password) {
    return { status: 'error', message: 'Enter your password.' }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    return { status: 'error', message: mapAuthError(error.message) }
  }

  const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard'
  redirect(safeNext)
}

export async function registerAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const fullName = getString(formData, 'fullName')
  const email = getString(formData, 'email').toLowerCase()
  const password = getString(formData, 'password')
  const confirmPassword = getString(formData, 'confirmPassword')
  const acceptedTerms = formData.get('acceptedTerms') === 'on'

  if (!fullName) {
    return { status: 'error', message: 'Enter your full name.' }
  }
  if (!email || !EMAIL_PATTERN.test(email)) {
    return { status: 'error', message: 'Enter a valid email address.' }
  }
  if (!password) {
    return { status: 'error', message: 'Create a password.' }
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { status: 'error', message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.` }
  }
  if (password !== confirmPassword) {
    return { status: 'error', message: 'Passwords do not match.' }
  }
  if (!acceptedTerms) {
    return { status: 'error', message: 'You need to agree to the Terms and Conditions to continue.' }
  }

  const supabase = await createClient()
  const origin = await getSiteOrigin()
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${origin}/auth/confirm?next=/dashboard`,
      data: {
        full_name: fullName,
      },
    },
  })

  if (error) {
    return { status: 'error', message: mapAuthError(error.message) }
  }

  // When email confirmations are enabled and the email already exists,
  // Supabase may return an obfuscated user with empty identities.
  if (data.user?.identities && data.user.identities.length === 0) {
    return {
      status: 'error',
      message: 'An account with this email already exists. Try logging in or resetting your password.',
    }
  }

  // If a session exists, confirmations are disabled and the user is signed in.
  if (data.session) {
    redirect('/dashboard')
  }

  return {
    status: 'success',
    message:
      'Account created. Please check your email to confirm your account before logging in.',
    email,
  }
}

export async function forgotPasswordAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = getString(formData, 'email').toLowerCase()

  if (!email || !EMAIL_PATTERN.test(email)) {
    return { status: 'error', message: 'Enter a valid email address.' }
  }

  const supabase = await createClient()
  const origin = await getSiteOrigin()
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/confirm?next=/reset-password`,
  })

  if (error) {
    return { status: 'error', message: mapAuthError(error.message) }
  }

  // Do not reveal whether the email exists.
  return {
    status: 'success',
    message:
      'If an account exists for this email, a password reset link has been sent. Please check your inbox.',
    email,
  }
}

export async function resetPasswordAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const password = getString(formData, 'password')
  const confirmPassword = getString(formData, 'confirmPassword')

  if (!password) {
    return { status: 'error', message: 'Enter a new password.' }
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { status: 'error', message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.` }
  }
  if (password !== confirmPassword) {
    return { status: 'error', message: 'Passwords do not match.' }
  }

  const supabase = await createClient()
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims()
  if (claimsError || !claimsData?.claims) {
    return {
      status: 'error',
      message:
        'Your reset link is invalid or has expired. Please request a new password reset email.',
    }
  }

  const { error } = await supabase.auth.updateUser({ password })
  if (error) {
    return { status: 'error', message: mapAuthError(error.message) }
  }

  // Sign out after password change so the user logs in with the new password.
  await supabase.auth.signOut()
  redirect('/login?message=password-updated')
}

export async function logoutAction(): Promise<void> {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}
