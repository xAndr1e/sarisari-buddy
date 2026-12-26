'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'
import { useFormStatus } from 'react-dom'
import { registerAction } from '@/actions/auth'
import { initialAuthActionState } from '@/types/auth'
import { authStyles } from '../styles'
import { Checkbox } from './Checkbox'
import { FormStatus } from './FormStatus'
import { PasswordInput } from './PasswordInput'
import { PasswordStrength } from './PasswordStrength'
import { SubmitButton } from './SubmitButton'
import { TextField } from './TextField'

function RegisterSubmit() {
  const { pending } = useFormStatus()
  return (
    <SubmitButton loading={pending} loadingLabel="Creating account...">
      Create Account
    </SubmitButton>
  )
}

export function RegisterForm() {
  const [state, formAction] = useActionState(registerAction, initialAuthActionState)
  const [password, setPassword] = useState('')

  return (
    <form action={formAction} className="space-y-5">
      <TextField
        id="register-full-name"
        name="fullName"
        type="text"
        autoComplete="name"
        label="Full Name"
        placeholder="Enter your full name"
        required
      />
      <TextField
        id="register-email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        label="Email Address"
        placeholder="Enter your email address"
        required
      />
      <PasswordInput
        id="register-password"
        name="password"
        autoComplete="new-password"
        label="Password"
        placeholder="Create a password"
        describedBy="register-password-strength"
        required
        minLength={8}
        onChange={(e) => setPassword(e.target.value)}
      />
      <PasswordStrength id="register-password-strength" password={password} />
      <PasswordInput
        id="register-confirm-password"
        name="confirmPassword"
        autoComplete="new-password"
        label="Confirm Password"
        placeholder="Re-enter your password"
        required
        minLength={8}
      />

      <Checkbox
        id="register-accepted-terms"
        name="acceptedTerms"
        label={
          <>
            I agree to the{' '}
            <span className="font-medium text-green-700">Terms and Conditions</span>
          </>
        }
        required
      />

      <FormStatus
        message={state.message}
        tone={state.status === 'success' ? 'success' : state.status === 'error' ? 'error' : 'info'}
      />
      {state.status === 'success' ? (
        <p className="text-sm text-stone-600">
          Already confirmed?{' '}
          <Link href="/login" className={authStyles.link}>
            Log in
          </Link>
        </p>
      ) : null}
      <RegisterSubmit />
    </form>
  )
}
