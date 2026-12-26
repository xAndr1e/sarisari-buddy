import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { LogoutButton } from '@/features/auth/components/LogoutButton'
import { authStyles } from '@/features/auth/styles'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Dashboard | SariSariBuddy',
}

export const instant = false

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getClaims()

  if (error || !data?.claims) {
    redirect('/login')
  }

  // Get full user details for display name/email.
  const { data: userData } = await supabase.auth.getUser()
  const user = userData.user
  const fullName =
    (user?.user_metadata?.full_name as string | undefined) ||
    (user?.user_metadata?.name as string | undefined) ||
    null
  const email = user?.email ?? (data.claims.email as string | undefined) ?? null

  return (
    <main className={`min-h-screen ${authStyles.page}`}>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-green-700">SariSariBuddy</p>
            <h1 className="mt-2 text-3xl font-bold text-green-950">Dashboard</h1>
            <p className="mt-2 text-stone-600">
              Your account is signed in. Store management features will appear here next.
            </p>
          </div>
          <div className="w-32 shrink-0">
            <LogoutButton />
          </div>
        </div>

        <section className={authStyles.card}>
          <h2 className="text-lg font-semibold text-green-950">Account</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="font-medium text-stone-500">Name</dt>
              <dd className="mt-1 text-stone-900">{fullName || '—'}</dd>
            </div>
            <div>
              <dt className="font-medium text-stone-500">Email</dt>
              <dd className="mt-1 text-stone-900">{email || '—'}</dd>
            </div>
            <div>
              <dt className="font-medium text-stone-500">User ID</dt>
              <dd className="mt-1 break-all font-mono text-xs text-stone-700">
                {data.claims.sub}
              </dd>
            </div>
          </dl>
        </section>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/" className={authStyles.secondaryButton + ' w-auto px-5'}>
            Back to home
          </Link>
        </div>
      </div>
    </main>
  )
}
