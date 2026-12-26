'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { resetPasswordAction } from '@/actions/auth'
import { initialAuthActionState } from '@/types/auth'
import { FormStatus } from './FormStatus'
import { PasswordInput } from './PasswordInput'
import { SubmitButton } from './SubmitButton'

function ResetPasswordSubmit() {
  const { pending } = useFormStatus()
  return (
    <SubmitButton loading={pending} loadingLabel="Updating password...">
      Update password
    </SubmitButton>
  )
}

export function ResetPasswordForm() {
  const [state, formAction] = useActionState(resetPasswordAction, initialAuthActionState)

  return (
    <form action={formAction} className="space-y-5">
      <PasswordInput
        id="reset-password"
        name="password"
        autoComplete="new-password"
        label="New Password"
        placeholder="Enter your new password"
        required
        minLength={8}
      />
      <PasswordInput
        id="reset-password-confirm"
        name="confirmPassword"
        autoComplete="new-password"
        label="Confirm New Password"
        placeholder="Re-enter your new password"
        required
        minLength={8}
      />

      <FormStatus
        message={state.message}
        tone={state.status === 'success' ? 'success' : state.status === 'error' ? 'error' : 'info'}
      />
      <ResetPasswordSubmit />
    </form>
  )
}
