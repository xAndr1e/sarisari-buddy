import { getPasswordStrength, type PasswordStrength as Strength } from "../utils/validation";

const levels: Record<Strength, { label: string; segments: number; bar: string; text: string }> = {
  weak: { label: "Weak password", segments: 1, bar: "bg-red-500", text: "text-red-600" },
  medium: { label: "Medium password", segments: 2, bar: "bg-yellow-400", text: "text-yellow-700" },
  strong: { label: "Strong password", segments: 3, bar: "bg-green-600", text: "text-green-700" },
};

export function PasswordStrength({ id, password }: { id: string; password: string }) {
  if (!password) return null;

  const { label, segments, bar, text } = levels[getPasswordStrength(password)];

  return (
    <div id={id} aria-live="polite" className="-mt-2">
      <div className="flex gap-1.5" aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <span
            key={n}
            className={`h-1.5 flex-1 rounded-full transition-colors ${n <= segments ? bar : "bg-stone-200"}`}
          />
        ))}
      </div>
      <p className={`mt-1.5 text-sm font-medium ${text}`}>{label}</p>
    </div>
  );
}