import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthLayout } from '@/features/auth/components/AuthLayout'
import { authStyles } from '@/features/auth/styles'

export const metadata: Metadata = {
  title: 'Authentication link error | SariSariBuddy',
}

export default function AuthCodeErrorPage() {
  return (
    <AuthLayout
      title="This link didn’t work"
      description="The sign-in, confirmation, or reset link is invalid, expired, or has already been used."
      footer={
        <>
          Need a new link?{' '}
          <Link href="/forgot-password" className={authStyles.link}>
            Reset your password
          </Link>
        </>
      }
    >
      <div className="space-y-4">
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Please request a new email confirmation or password reset link and try again.
        </p>
        <Link href="/login" className={authStyles.primaryButton}>
          Back to login
        </Link>
      </div>
    </AuthLayout>
  )
}
