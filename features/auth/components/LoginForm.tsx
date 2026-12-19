"use client";

import Link from "next/link";
import { useAuthForm } from "../hooks/useAuthForm";
import { submitLogin } from "../services/authService";
import { authStyles } from "../styles";
import type { LoginValues } from "../types";
import { validateLogin } from "../utils/validation";
import { Checkbox } from "./Checkbox";
import { FormStatus } from "./FormStatus";
import { PasswordInput } from "./PasswordInput";
import { SubmitButton } from "./SubmitButton";
import { TextField } from "./TextField";

export function LoginForm() {
  const { field, checkbox, isSubmitting, status, handleSubmit } = useAuthForm<LoginValues>({
    idPrefix: "login",
    initialValues: { email: "", password: "", rememberMe: false },
    validate: validateLogin,
    onSubmit: submitLogin, // TODO(auth): pass onSuccess to redirect after sign-in
  });

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <TextField
        {...field("email")}
        type="email"
        inputMode="email"
        autoComplete="email"
        label="Email Address"
        placeholder="Enter your email address"
      />
      <PasswordInput
        {...field("password")}
        autoComplete="current-password"
        label="Password"
        placeholder="Enter your password"
      />

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <Checkbox {...checkbox("rememberMe")} label="Remember me" />
        {/* TODO: /forgot-password does not exist yet. */}
        <Link href="/forgot-password" className={`inline-flex min-h-11 items-center text-sm ${authStyles.link}`}>
          Forgot password?
        </Link>
      </div>

      <FormStatus message={status} />
      <SubmitButton loading={isSubmitting} loadingLabel="Logging in...">
        Log in
      </SubmitButton>
    </form>
  );
}