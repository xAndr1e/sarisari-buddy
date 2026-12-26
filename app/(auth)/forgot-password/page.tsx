import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthLayout } from '@/features/auth/components/AuthLayout'
import { ForgotPasswordForm } from '@/features/auth/components/ForgotPasswordForm'
import { authStyles } from '@/features/auth/styles'

export const metadata: Metadata = {
  title: 'Forgot password | SariSariBuddy',
}

export default function ForgotPasswordPage() {
  return (
    <AuthLayout
      title="Forgot your password?"
      description="Enter your email address and we’ll send you a link to reset your password."
      footer={
        <>
          Remembered your password?{' '}
          <Link href="/login" className={authStyles.link}>
            Back to login
          </Link>
        </>
      }
    >
      <ForgotPasswordForm />
    </AuthLayout>
  )
}
