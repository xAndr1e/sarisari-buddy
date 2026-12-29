# SariSariBuddy

A mobile-first sales and inventory management web application for Filipino sari-sari stores. SariSariBuddy is designed to make recording sales, monitoring stock, and reviewing daily performance simple and accessible.

## Project Goals

- Simplify daily sales recording through a quick product tally.
- Automatically deduct stock when a sale is confirmed.
- Track inventory and identify low-stock products.
- Generate daily sales summaries and estimated gross profit.
- Provide a friendly, easy-to-use interface for store owners.

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js (App Router), TypeScript |
| Styling | Tailwind CSS |
| Backend | Express.js, TypeScript (planned/preserved architecture) |
| Database | Supabase (PostgreSQL) |
| Authentication | Supabase Auth (`@supabase/ssr`, cookie-based SSR sessions) |
| Frontend hosting | Vercel (planned) |
| Backend hosting | Render (planned) |
| Version control | Git, GitHub |

## Authentication (Implemented)

SariSariBuddy uses **Supabase Auth** with the official **`@supabase/ssr`** package for cookie-based server-side sessions in Next.js.

### Implemented features

- [x] Registration (full name, email, password, confirm password)
- [x] Login (email/password and Google OAuth)
- [x] Logout (server action + Supabase sign out)
- [x] Forgot password (reset email request)
- [x] Reset password (new password + confirmation)
- [x] Email confirmation / recovery callback route (`/auth/confirm`)
- [x] Protected dashboard route (`/dashboard`)
- [x] Session refresh in Next.js `proxy.ts` (Next.js 16 proxy convention)
- [x] Redirect unauthenticated users to login
- [x] Allow signed-in users to reach login/register to recover stale sessions
- [x] Friendly validation and auth error messages
- [x] Loading/pending states on form submission
- [x] Password visibility toggles
- [x] Mobile-first auth UI matching SariSariBuddy branding

### Authentication architecture

- **Browser client:** `lib/supabase/client.ts` (`createBrowserClient`)
- **Server client:** `lib/supabase/server.ts` (`createServerClient` + Next.js cookies)
- **Session refresh / route protection:** `lib/supabase/proxy.ts` + root `proxy.ts`
  - Calls `supabase.auth.getClaims()` to validate/refresh the session cookie.
  - Protects `/dashboard`, `/onboarding`, and the store-scoped app routes, redirecting to `/login?next=...` when unauthenticated.
  - Allows authenticated users to open `/login` and `/register` so stale sessions can be recovered.
- **Auth mutations (server actions):** `actions/auth.ts`
  - `googleSignInAction` -> `signInWithOAuth({ provider: "google" })` using PKCE, redirecting to `/auth/confirm`
  - `loginAction` -> `signInWithPassword`, then redirects to `/onboarding` (or safe `next` path); `/onboarding` sends users with a store to `/dashboard`
  - `registerAction` -> `signUp` with email redirect to `/auth/confirm?next=/onboarding`
  - `forgotPasswordAction` -> `resetPasswordForEmail` with redirect to `/auth/confirm?next=/reset-password`
  - `resetPasswordAction` -> validates recovery session, `updateUser({ password })`, signs out, redirects to login
  - `logoutAction` -> signs out and redirects to login
- **Auth callback route:** `app/auth/confirm/route.ts`
  - Supports PKCE `code` exchange and token-hash `verifyOtp` flows.
  - Validates the `next` redirect target to same-origin paths only; defaults to `/onboarding`.
- **UI:** `features/auth/components/*` + `app/(auth)/*` pages.

### Authentication flow

1. **Register:** user submits full name/email/password -> server action calls Supabase `signUp` -> Supabase sends confirmation email (when confirmations are enabled) -> user clicks link -> `/auth/confirm` verifies/exchanges token -> user lands on `/onboarding` (or `/dashboard` if they already have a store).
2. **Login:** user submits email/password -> server action calls `signInWithPassword` -> session cookies are set -> redirect to `/onboarding` (or safe `next` path).
3. **Forgot password:** user submits email -> server action calls `resetPasswordForEmail` -> Supabase sends recovery link -> `/auth/confirm` establishes recovery session -> redirect to `/reset-password`.
4. **Reset password:** user submits new password -> server action verifies claims/session -> updates password -> signs out -> redirects to `/login?message=password-updated`.
5. **Logout:** logout form submits server action -> Supabase sign out -> redirect to `/login`.
6. **Session persistence:** proxy refreshes tokens via `getClaims()` on requests; protected pages also verify claims server-side.

## Required environment variables

Create `.env.local` (or configure hosting environment variables) using `.env.example`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key

# Optional but recommended for correct email redirect URLs in deployed environments
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Notes:
- Use the Supabase **Project URL** and **publishable/anon key** (safe for browser use with RLS).
- Never expose `service_role` / secret keys to the browser or commit them.
- `.env*` files are ignored by git (except `.env.example`).

## Supabase setup instructions

### 1. Project configuration

1. Open your Supabase project dashboard.
2. Go to **Project Settings > API**.
3. Copy the **Project URL** and **Publishable key** into `.env.local`.

### 2. Auth URL configuration

In Supabase Dashboard (**Authentication > URL Configuration**):

- Set **Site URL** to your app URL (e.g. `http://localhost:3000` for local dev).
- Add **Redirect URLs** for environments you use, for example:
  - `http://localhost:3000/auth/confirm`
  - `http://localhost:3000/**` (local dev convenience) or specific paths
  - `https://your-production-domain.com/auth/confirm`

The app sends email links to `/auth/confirm` with a safe `next` path (`/onboarding` or `/reset-password`). Make sure the redirect allowlist includes the exact `/auth/confirm` URL (with its query string) so Supabase does not fall back to the bare Site URL (`http://localhost:3000`).

### 3. Email auth configuration

In **Authentication > Providers > Email**:

- Enable Email provider.
- Configure whether email confirmations are required (recommended for production).
- Configure password reset emails.

### 4. Email templates (recommended for SSR PKCE flow)

The callback route supports both code exchange (`code`) and token-hash (`token_hash`) verification. The simplest option is Supabase's default `{{ .ConfirmationURL }}` link, which includes the `redirect_to` value passed by `signUp`/`resetPasswordForEmail` (`/auth/confirm?next=/onboarding` or `/auth/confirm?next=/reset-password`).

If you customize the templates for token-hash verification, point the link at `/auth/confirm` (not bare `{{ .SiteURL }}`, which lands on the landing page):

**Confirm signup**
```html
<a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/onboarding">Confirm email</a>
```

**Reset password**
```html
<a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password">Reset password</a>
```

### 5. Optional profile table (review before applying)
### 5. Google sign-in (optional but implemented)

Google sign-in uses Supabase Auth OAuth with the PKCE flow (server action `googleSignInAction` in `actions/auth.ts` -> `/auth/confirm` code exchange -> session cookies -> dashboard). The `redirectTo` URL has no query string so it matches the Supabase redirect allowlist exactly; the safe post-login path is restored from a short-lived httpOnly cookie. The same flow handles both first-time Google registration and returning-user sign-in.

Setup (see https://supabase.com/docs/guides/auth/social-sign-in/auth-google):

1. In [Google Cloud Console](https://console.cloud.google.com/auth/clients), create/select a project and configure the **OAuth consent screen**.
2. Create an **OAuth client ID** of type **Web application**.
   - Under **Authorized redirect URIs**, add your Supabase callback URL: `https://<your-project-ref>.supabase.co/auth/v1/callback`.
   - For local Supabase CLI use `http://127.0.0.1:54321/auth/v1/callback`.
3. In Supabase Dashboard (**Authentication > Providers > Google**), enable Google and paste the **Client ID** and **Client Secret** from Google.
4. In Supabase Dashboard (**Authentication > URL Configuration > Redirect URLs**), allow your app callback URLs:
   - `http://localhost:3000/auth/confirm`
   - `https://your-production-domain.com/auth/confirm`
   - Preview deployment wildcards if needed (e.g. `https://*-your-team.vercel.app/auth/confirm`).
5. If Google shows an "unverified app" warning during testing, add your Google test users in the OAuth consent screen (or submit the app for verification before public launch).

Note: Google sign-in requires your Supabase project's Google provider to be enabled. Until then, the button shows a friendly error and email/password auth continues to work.

### 6. Optional profile table (review before applying)

A **review-only** migration is included at:

- `supabase/migrations/20260411120000_create_profiles.sql`

It creates a `public.profiles` table linked to `auth.users` with RLS policies (users can only access their own row) and an optional trigger to populate profile data from auth metadata.

**Do not apply blindly.** Inspect the existing Supabase schema first and reuse/adjust existing tables if present.

## Local development

### Prerequisites

- Node.js 20+ (recommended)
- npm
- A Supabase project with Auth enabled

### Install and run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Useful scripts

```bash
npm run dev     # Start Next.js dev server
npm run lint    # Run ESLint
npm run build   # Production build
npm run start   # Start production server
```

### Production deployment notes

- Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_SITE_URL` in your hosting provider **before building/deploying**. `NEXT_PUBLIC_*` variables are baked into the client/production build; changing them at runtime alone is not enough — redeploy/rebuild after changing them.
- Set `NEXT_PUBLIC_SITE_URL` to your production origin (e.g. `https://your-domain.com`, no trailing slash) so email confirmation/reset links point to the correct host.
- Add your production origin and `https://your-domain.com/auth/confirm` to Supabase **Authentication > URL Configuration > Redirect URLs**.
- If you see a production-only 500 error:
  - Check your hosting platform server logs (Vercel: Deployments > Runtime Logs; other hosts: app/server logs).
  - If logs mention `Missing Supabase configuration`, rebuild/redeploy with the required environment variables.
  - If `/auth/confirm` fails with `URL.parse is not a function`, deploy the current version (it now uses `new URL`, compatible with Node 20+).


## Project structure (auth-relevant)

```text
app/
  (auth)/
    login/page.tsx
    register/page.tsx
    forgot-password/page.tsx
    reset-password/page.tsx
  auth/
    confirm/route.ts
    auth-code-error/page.tsx
  dashboard/page.tsx
actions/
  auth.ts
features/auth/
  components/
  styles.ts
lib/supabase/
  client.ts
  server.ts
  proxy.ts
types/
  auth.ts
proxy.ts
```

## MVP Features (overall)

### 1. Authentication
- [x] Login and registration
- [x] Logout
- [x] Forgot and reset password
- [x] Protected dashboard routes
- [x] Session persistence / refresh (Supabase SSR)
- [x] Form validation and error states
- [ ] Store-specific data access (requires store/profile schema + RLS wiring)

### 2. Store Dashboard
- [ ] Today's sales and estimated gross profit
- [ ] Transaction count
- [ ] Low-stock products
- [ ] Recent transactions
- [ ] Quick access to Sales Tally

### 3. Sales Tally (POS)
- [ ] Product search and quick-select buttons
- [ ] Quantity adjustment and cart management
- [ ] Custom selling price and single-piece selling
- [ ] Automatic total calculation
- [ ] Cash received and change calculation
- [ ] Confirm and record sale
- [ ] Automatic inventory deduction

### 4. Product Management
- [ ] Add, edit, and deactivate products
- [ ] Product categories and images
- [ ] Purchase and selling prices
- [ ] Available stock and unit of measurement
- [ ] Low-stock threshold

### 5. Inventory Management
- [ ] View current stock
- [ ] Restock and manually adjust stock
- [ ] Low-stock and out-of-stock indicators
- [ ] Inventory movement history

### 6. Transaction History
- [ ] View and search transactions
- [ ] Filter by date
- [ ] View transaction details and sold items
- [ ] Void incorrect transactions with stock restoration

### 7. Daily Sales Summary
- [ ] Total revenue and estimated gross profit
- [ ] Transaction count and items sold
- [ ] Best-selling products
- [ ] End-of-day closing and daily history

### 8. Store Settings
- [ ] Store name and logo
- [ ] Owner information
- [ ] Currency settings
- [ ] Default low-stock threshold

## Development Guidelines

- Keep the architecture modular and avoid overengineering the MVP.
- Validate sales and inventory changes on the backend.
- Record sales and inventory deductions in a single database transaction.
- Enforce store-specific access controls and Supabase Row Level Security.
- Never expose Supabase service-role credentials to the frontend.
- Keep environment variables out of version control.
- Use a separate development branch and avoid pushing unfinished changes to `main` after public launch.

## Project Status

Authentication module implemented (Supabase Auth + Next.js SSR). Supabase dashboard email/redirect configuration and real end-to-end auth testing are still required in the target Supabase project.