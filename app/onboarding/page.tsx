import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentStore } from '@/lib/server/auth';
import { OnboardingForm } from '@/features/onboarding/OnboardingForm';

export const metadata: Metadata = { title: 'Set up your store | SariSariBuddy' };
export const dynamic = 'force-dynamic';

export default async function OnboardingPage() {
  const { store, profile } = await getCurrentStore();
  if (store) redirect('/dashboard');

  return (
    <main className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto max-w-xl rounded-3xl border border-line bg-surface p-6 shadow-sm sm:p-8">
        <p className="text-sm font-medium text-brand-700">Welcome{profile.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">Set up your sari-sari store</h1>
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
