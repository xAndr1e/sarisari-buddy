import { Suspense } from 'react';
import { PageSkeleton } from '@/components/layout/PageSkeleton';
import type { Metadata } from 'next';
import { requireStore } from '@/lib/server/auth';
import { StoreSettingsForm, ProfileSettingsForm } from '@/features/settings/SettingsForms';


export const metadata: Metadata = { title: 'Store Settings | SariSariBuddy' };

async function SettingsPageContent() {
  const { store, profile } = await requireStore();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-brand-700">Settings</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Store Settings</h1>
        <p className="mt-1 text-sm text-muted">Manage your store details and your profile.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="font-display text-lg font-semibold text-ink">Store information</h2>
          <p className="mt-1 text-sm text-muted">These details identify your store in SariSariBuddy.</p>
          <div className="mt-4">
            <StoreSettingsForm store={store} />
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="font-display text-lg font-semibold text-ink">Owner profile</h2>
          <p className="mt-1 text-sm text-muted">Update your name shown in the app.</p>
          <div className="mt-4">
            <ProfileSettingsForm fullName={profile.full_name ?? ''} email={profile.email ?? ''} />
          </div>
        </section>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SettingsPageContent />
    </Suspense>
  );
}
