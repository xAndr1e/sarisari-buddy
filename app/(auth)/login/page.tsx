import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthLayout } from '@/features/auth/components/AuthLayout'
import { GoogleAuthSection } from '@/features/auth/components/GoogleAuthSection'
import { LoginForm } from '@/features/auth/components/LoginForm'
import { authStyles } from '@/features/auth/styles'

export const metadata: Metadata = {
  title: 'SariSariBuddy | Log in',
}

export const instant = false

type LoginPageProps = {
  searchParams: Promise<{ next?: string; message?: string }>
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next, message } = await searchParams
  const notice =
    message === 'password-updated'
      ? 'Your password has been updated. Please log in with your new password.'
      : undefined

  return (
    <AuthLayout
      title="Welcome Back!"
      footer={
        <>
          Don&apos;t have an account yet?{' '}
          <Link href="/register" className={authStyles.link}>
            Create one
          </Link>
        </>
      }
    >
      <LoginForm next={next} notice={notice} />
      <GoogleAuthSection next={next} />
    </AuthLayout>
  )
}
