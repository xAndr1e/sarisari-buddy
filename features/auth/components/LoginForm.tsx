'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { loginAction } from '@/actions/auth'
import { initialAuthActionState } from '@/types/auth'
import { authStyles } from '../styles'
import { Checkbox } from './Checkbox'
import { FormStatus } from './FormStatus'
import { PasswordInput } from './PasswordInput'
import { SubmitButton } from './SubmitButton'
import { TextField } from './TextField'

function LoginSubmit() {
  const { pending } = useFormStatus()
  return (
    <SubmitButton loading={pending} loadingLabel="Logging in...">
      Log in
    </SubmitButton>
  )
}

type LoginFormProps = {
  next?: string
  notice?: string
}

export function LoginForm({ next, notice }: LoginFormProps) {
  const [state, formAction] = useActionState(loginAction, initialAuthActionState)

  return (
    <form action={formAction} className="space-y-5">
      {next ? <input type="hidden" name="next" value={next} /> : null}

      <TextField
        id="login-email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        label="Email Address"
        placeholder="Enter your email address"
        required
      />
      <PasswordInput
        id="login-password"
        name="password"
        autoComplete="current-password"
        label="Password"
        placeholder="Enter your password"
        required
      />

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <Checkbox id="login-remember-me" name="rememberMe" label="Remember me" defaultChecked />
        <Link
          href="/forgot-password"
          className={`inline-flex min-h-11 items-center text-sm ${authStyles.link}`}
        >
          Forgot password?
        </Link>
      </div>

      {notice ? <FormStatus message={notice} tone="success" /> : null}
      <FormStatus message={state.status === 'error' ? state.message : null} />
      <LoginSubmit />
    </form>
  )
}
