"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import type { AuthResult, FieldErrors } from "../types";

type Options<T> = {
  /** Prefix for input ids, e.g. "login" -> "login-email". */
  idPrefix: string;
  initialValues: T;
  validate: (values: T) => FieldErrors<T>;
  onSubmit: (values: T) => Promise<AuthResult>;
  /** Called when onSubmit returns { ok: true } (e.g. redirect). */
  onSuccess?: () => void;
};

/** Shared state, validation timing, and submit handling for the auth forms. */
export function useAuthForm<T extends Record<string, string | boolean>>({
  idPrefix,
  initialValues,
  validate,
  onSubmit,
  onSuccess,
}: Options<T>) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const submittingRef = useRef(false);

  const errors = validate(values);

  const shared = (name: keyof T & string) => ({
    id: `${idPrefix}-${name}`,
    name,
    disabled: isSubmitting,
    onBlur: () => setTouched((prev) => ({ ...prev, [name]: true })),
    // Errors stay hidden until the field is touched or the form is submitted.
    error: touched[name] || submitted ? errors[name] : undefined,
  });

  const setValue = (name: keyof T, value: string | boolean) =>
    setValues((prev) => ({ ...prev, [name]: value }));

  /** Props for TextField / PasswordInput. */
  const field = (name: keyof T & string) => ({
    ...shared(name),
    value: values[name] as string,
    onChange: (e: ChangeEvent<HTMLInputElement>) => setValue(name, e.target.value),
  });

  /** Props for Checkbox. */
  const checkbox = (name: keyof T & string) => {
    const { error, ...rest } = shared(name);
    return {
      ...rest,
      error,
      checked: values[name] as boolean,
      onChange: (e: ChangeEvent<HTMLInputElement>) => setValue(name, e.target.checked),
    };
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return; // prevent duplicate submissions

    setSubmitted(true);
    setStatus(null);

    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) {
      document.getElementById(`${idPrefix}-${firstInvalid}`)?.focus();
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      const result = await onSubmit(values);
      if (result.ok) onSuccess?.();
      else setStatus(result.message);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return { values, field, checkbox, isSubmitting, status, handleSubmit };
}