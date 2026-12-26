type FormStatusProps = {
  message?: string | null
  tone?: 'error' | 'success' | 'info'
}

/** Form-level message. Always mounted so screen readers announce changes. */
export function FormStatus({ message, tone = 'error' }: FormStatusProps) {
  const toneClass =
    tone === 'success'
      ? 'border-green-200 bg-green-50 text-green-800'
      : tone === 'info'
        ? 'border-amber-200 bg-amber-50 text-amber-800'
        : 'border-red-200 bg-red-50 text-red-700'

  return (
    <div role="status" aria-live="polite">
      {message ? (
        <p className={`rounded-xl border px-4 py-3 text-sm ${toneClass}`}>{message}</p>
      ) : null}
    </div>
  )
}
