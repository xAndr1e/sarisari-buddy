"use client";

import { useAuthForm } from "../hooks/useAuthForm";
import { submitRegister } from "../services/authService";
import type { RegisterValues } from "../types";
import { validateRegister } from "../utils/validation";
import { Checkbox } from "./Checkbox";
import { FormStatus } from "./FormStatus";
import { PasswordInput } from "./PasswordInput";
import { PasswordStrength } from "./PasswordStrength";
import { SubmitButton } from "./SubmitButton";
import { TextField } from "./TextField";

export function RegisterForm() {
  const { values, field, checkbox, isSubmitting, status, handleSubmit } =
    useAuthForm<RegisterValues>({
      idPrefix: "register",
      initialValues: { email: "", password: "", acceptedTerms: false },
      validate: validateRegister,
      onSubmit: submitRegister, // TODO(auth): pass onSuccess to continue to store setup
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
        autoComplete="new-password"
        label="Password"
        placeholder="Create a password"
        describedBy="register-password-strength"
      />
      <PasswordStrength id="register-password-strength" password={values.password} />

      {/* TODO: link "Terms and Conditions" once that page exists. */}
      <Checkbox
        {...checkbox("acceptedTerms")}
        label={
          <>
            I agree to the <span className="font-medium text-green-700">Terms and Conditions</span>
          </>
        }
      />

      <FormStatus message={status} />
      <SubmitButton loading={isSubmitting} loadingLabel="Creating account...">
        Create Account
      </SubmitButton>
    </form>
  );
}