import type { InputHTMLAttributes } from "react";
import { authStyles } from "../styles";

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  id: string;
  label: string;
  error?: string;
};

export function TextField({ id, label, error, className = "", ...inputProps }: TextFieldProps) {
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className={authStyles.label}>
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`${authStyles.input} ${error ? authStyles.inputError : authStyles.inputOk} ${className}`}
        {...inputProps}
      />
      {error && (
        <p id={errorId} className={authStyles.error}>
          {error}
        </p>
      )}
    </div>
  );
}