export type LoginValues = {
  email: string;
  password: string;
  rememberMe: boolean;
};

export type RegisterValues = {
  email: string;
  password: string;
  acceptedTerms: boolean;
};

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

export type AuthResult = { ok: true } | { ok: false; message: string };