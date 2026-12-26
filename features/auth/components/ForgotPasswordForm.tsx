'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { forgotPasswordAction } from '@/actions/auth'
import { initialAuthActionState } from '@/types/auth'
import { FormStatus } from './FormStatus'
import { SubmitButton } from './SubmitButton'
import { TextField } from './TextField'

function ForgotPasswordSubmit() {
  const { pending } = useFormStatus()
  return (
    <SubmitButton loading={pending} loadingLabel="Sending reset link...">
      Send reset link
    </SubmitButton>
  )
}

export function ForgotPasswordForm() {
  const [state, formAction] = useActionState(forgotPasswordAction, initialAuthActionState)

  return (
    <form action={formAction} className="space-y-5">
      <TextField
        id="forgot-password-email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        label="Email Address"
        placeholder="Enter your email address"
        required
      />

      <FormStatus
        message={state.message}
        tone={state.status === 'success' ? 'success' : state.status === 'error' ? 'error' : 'info'}
      />
      <ForgotPasswordSubmit />
    </form>
  )
}
