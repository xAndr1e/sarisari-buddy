/**
 * Shared class strings for the auth pages.
 *
 * These use Tailwind's default palette as a stand-in for the landing page's
 * design tokens. To match your tokens exactly, swap the color utilities in
 * THIS file only (e.g. `green-600` -> `primary`, `bg-[#FBF9F4]` -> `bg-background`).
 */
export const authStyles = {
  page: "bg-[#FBF9F4] text-stone-800",
  card: "rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8",

  label: "mb-1.5 block text-sm font-medium text-stone-800",
  input:
    "h-12 w-full rounded-xl border bg-white px-4 text-base text-stone-900 placeholder:text-stone-400 transition-colors focus:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:bg-stone-100 disabled:text-stone-500",
  inputOk:
    "border-stone-300 focus-visible:border-green-600 focus-visible:ring-green-600/30",
  inputError:
    "border-red-500 focus-visible:border-red-500 focus-visible:ring-red-500/30",
  error: "mt-1.5 text-sm text-red-600",

  link: "font-medium text-green-700 underline-offset-4 hover:text-green-800 hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/40",

  primaryButton:
    "inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-6 text-base font-semibold text-white transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
  secondaryButton:
    "inline-flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-stone-300 bg-white px-6 text-base font-semibold text-stone-800 transition-colors hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
} as const;