import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentStore } from '@/lib/server/auth';
import { OnboardingForm } from '@/features/onboarding/OnboardingForm';
import { signOutAction } from '@/actions/signout';

export const instant = false;

export const metadata: Metadata = { title: 'Set up your store | SariSariBuddy' };

export default async function OnboardingPage() {
  const { store, profile } = await getCurrentStore();
  if (store) redirect('/dashboard');

  return (
    <main className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto max-w-xl rounded-3xl border border-line bg-surface p-6 shadow-sm sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-brand-700">Welcome{profile.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}</p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">Set up your sari-sari store</h1>
          </div>
          <form action={signOutAction}>
            <button type="submit" className="text-sm font-medium text-muted underline-offset-4 hover:text-ink hover:underline">
              Log out
            </button>
          </form>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Create your store profile so SariSariBuddy can track your products, sales, and inventory in one place.
        </p>
        <div className="mt-6">
          <OnboardingForm />
        </div>
      </div>
    </main>
  );
}
