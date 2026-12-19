/** Form-level message (e.g. server errors later on). Always mounted so screen readers announce changes. */
export function FormStatus({ message }: { message: string | null }) {
  return (
    <div role="status" aria-live="polite">
      {message && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {message}
        </p>
      )}
    </div>
  );
}