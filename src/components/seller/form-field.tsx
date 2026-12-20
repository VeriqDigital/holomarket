import type { ReactNode } from "react";
import type { Errors } from "@/lib/seller/validation";

export function Field({
  id,
  label,
  hint,
  error,
  children,
  wide = false,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={`seller-field${wide ? " field-wide" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {hint && (
        <p id={`${id}-hint`} className="field-hint">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}
export function fieldA11y(id: string, errors: Errors, hint = false) {
  return {
    id,
    "aria-invalid": errors[id] ? (true as const) : undefined,
    "aria-describedby":
      [hint ? `${id}-hint` : "", errors[id] ? `${id}-error` : ""]
        .filter(Boolean)
        .join(" ") || undefined,
  };
}
export function ErrorSummary({ errors }: { errors: Errors }) {
  const entries = Object.entries(errors);
  return entries.length ? (
    <div className="seller-errors" role="alert">
      <p>Please check these details:</p>
      <ul>
        {entries.map(([key, value]) => (
          <li key={key}>
            <a
              href={`#${key}`}
              onClick={() => document.getElementById(key)?.focus()}
            >
              {value}
            </a>
          </li>
        ))}
      </ul>
    </div>
  ) : null;
}
