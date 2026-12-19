import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { authStyles } from "../styles";

type SubmitButtonProps = {
  loading: boolean;
  loadingLabel: string;
  children: ReactNode;
};

export function SubmitButton({ loading, loadingLabel, children }: SubmitButtonProps) {
  return (
    <button type="submit" disabled={loading} aria-busy={loading} className={authStyles.primaryButton}>
      {loading && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
      {loading ? loadingLabel : children}
    </button>
  );
}