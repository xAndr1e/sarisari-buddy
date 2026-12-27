'use client'

import { useActionState } from 'react'
import { useFormStatus } from 'react-dom'
import { googleSignInAction } from '@/actions/auth'
import { initialAuthActionState } from '@/types/auth'
import { authStyles } from '../styles'
import { FormStatus } from './FormStatus'

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.2 5.5-4.7 7.2l7.3 5.7c4.3-4 6.7-9.9 6.7-17.4z"
      />
      <path
        fill="#FBBC05"
        d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.3-5.7c-2 1.4-4.6 2.3-8.6 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"
      />
    </svg>
  )
}

function GoogleSubmit() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={authStyles.secondaryButton}
    >
      {pending ? (
        <span
          className="h-5 w-5 animate-spin rounded-full border-2 border-stone-300 border-t-green-600"
          aria-hidden="true"
        />
      ) : (
        <GoogleIcon />
      )}
      {pending ? 'Redirecting to Google...' : 'Continue with Google'}
    </button>
  )
}

/** "Continue with Google" button plus an "or" divider; sits above the email form. */
export function GoogleAuthSection({ next }: { next?: string }) {
  const [state, formAction] = useActionState(googleSignInAction, initialAuthActionState)

  return (
    <div className="mt-4 space-y-4">

      <div className="flex items-center gap-4 text-sm text-stone-500" role="separator">
        <span className="h-px flex-1 bg-stone-200" />
        or
        <span className="h-px flex-1 bg-stone-200" />
      </div>

      <form action={formAction}>
        {next ? <input type="hidden" name="next" value={next} /> : null}
        <GoogleSubmit />
      </form>

      <FormStatus message={state.status === 'error' ? state.message : null} />

    </div>
  )
}
