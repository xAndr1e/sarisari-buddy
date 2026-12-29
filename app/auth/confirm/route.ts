import { type EmailOtpType } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { type NextRequest } from 'next/server'

import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const { searchParams, origin, host } = new URL(request.url)
  const token_hash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null
  const code = searchParams.get('code')

  // Keep "next" only when it points to this site (new URL works on Node 20+ too).
  // Fall back to the short-lived OAuth cookie, then onboarding (which redirects
  // to /dashboard automatically when the user already has a store).
  const cookieStore = await cookies()
  const nextParam = searchParams.get('next') ?? cookieStore.get('ssb_oauth_next')?.value
  cookieStore.delete('ssb_oauth_next')

  let next = '/onboarding'
  try {
    const target = new URL(nextParam ?? '/onboarding', origin)
    if (
      ['http:', 'https:'].includes(target.protocol) &&
      target.host === host &&
      !target.pathname.startsWith('//')
    ) {
      next = `${target.pathname}${target.search}${target.hash}`
    }
  } catch {
    next = '/onboarding'
  }

  // OAuth providers can return errors (e.g. access_denied) instead of a code.
  if (searchParams.has('error')) {
    redirect('/auth/auth-code-error')
  }

  const supabase = await createClient()

  // PKCE / code-exchange flow (email confirmation, password recovery, OAuth).
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      redirect(next)
    }
  }

  // Token-hash flow (email templates using {{ .TokenHash }}).
  if (token_hash && type) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash,
    })
    if (!error) {
      redirect(next)
    }
  }

  redirect('/auth/auth-code-error')
}
