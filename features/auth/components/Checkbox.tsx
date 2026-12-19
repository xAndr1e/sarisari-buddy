import type { InputHTMLAttributes, ReactNode } from "react";
import { authStyles } from "../styles";

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "type"> & {
  id: string;
  label: ReactNode;
  error?: string;
};

export function Checkbox({ id, label, error, ...inputProps }: CheckboxProps) {
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3 text-sm text-stone-700">
        <input
          id={id}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-stone-300 accent-green-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/40 focus-visible:ring-offset-2"
          {...inputProps}
        />
        <span className="pt-0.5">{label}</span>
      </label>
      {error && (
        <p id={errorId} className={authStyles.error}>
          {error}
        </p>
      )}
    </div>
  );
}