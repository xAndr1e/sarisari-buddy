import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthLayout } from '@/features/auth/components/AuthLayout'
import { ResetPasswordForm } from '@/features/auth/components/ResetPasswordForm'
import { authStyles } from '@/features/auth/styles'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'SariSariBuddy | Reset Password',
}

export const instant = false

export default async function ResetPasswordPage() {
  await connection()
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const hasRecoverySession = Boolean(data?.claims)

  return (
    <AuthLayout
      title="Set a new password"
      footer={
        <>
          Back to{' '}
          <Link href="/login" className={authStyles.link}>
            login
          </Link>
        </>
      }
    >
      {hasRecoverySession ? (
        <ResetPasswordForm />
      ) : (
        <div className="space-y-4">
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Your password reset link is missing, invalid, or expired. Please request a new one.
          </p>
          <Link href="/forgot-password" className={authStyles.primaryButton}>
            Request a new reset link
          </Link>
        </div>
      )}
    </AuthLayout>
  )
}
