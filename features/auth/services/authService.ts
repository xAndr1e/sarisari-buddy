import type { AuthResult, LoginValues, RegisterValues } from "../types";

/**
 * PLACEHOLDERS ONLY.
 *
 * These intentionally do not authenticate, create accounts, store anything,
 * or return a fake success. Replace the bodies when the auth backend is
 * connected (e.g. Supabase), keeping the AuthResult return shape so the forms
 * keep working.
 */

export async function submitLogin(values: LoginValues): Promise<AuthResult> {
  void values;
  // TODO(auth): sign the user in here, then return { ok: true }.
  return {
    ok: false,
    message: "Login isn't available yet. Authentication is coming soon.",
  };
}

export async function submitRegister(values: RegisterValues): Promise<AuthResult> {
  void values;
  // TODO(auth): create the account here, then return { ok: true }.
  // Store details are collected in a separate onboarding step after sign-up.
  return {
    ok: false,
    message: "Registration isn't available yet. Account creation is coming soon.",
  };
}

export async function signInWithGoogle(): Promise<AuthResult> {
  // TODO(auth): start the Google OAuth flow here (e.g. Supabase signInWithOAuth({ provider: "google" })).
  // The same flow covers both sign-in and sign-up for new Google users.
  return {
    ok: false,
    message: "Google sign-in isn't available yet. It's coming soon.",
  };
}