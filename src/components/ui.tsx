import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { cn } from "../lib/cn";

/* ------------------------------------------------------------------ */
/* Button — one primary action, in one spot, 48px touch target.        */
/* Primary = forest. Accent = terracotta, used sparingly for the one   */
/* action that moves an order forward (Send / Pay).                    */
/* ------------------------------------------------------------------ */

type ButtonVariant = "primary" | "accent" | "secondary" | "ghost" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "md" | "lg";
}

const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    "bg-forest text-white hover:bg-forest-deep shadow-card disabled:bg-forest/40",
  accent:
    "bg-terra text-white hover:bg-terra-deep shadow-card disabled:bg-terra/40",
  secondary:
    "bg-surface text-ink border border-black/10 hover:bg-sand-soft shadow-card disabled:text-muted",
  ghost: "bg-transparent text-ink-soft hover:bg-black/5 disabled:text-muted",
  danger:
    "bg-danger-soft text-danger border border-danger/20 hover:bg-danger hover:text-white disabled:opacity-50",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-all duration-150 ease-out",
        "active:scale-[0.98] disabled:cursor-not-allowed disabled:active:scale-100",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terra",
        size === "lg" && "min-h-12 px-5 text-base",
        buttonVariants[variant],
        className,
      )}
      {...props}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Card — white surface, alpha border, concentric radius.              */
/* Outer 20px, inner elements 12px. No shadows pretending to be depth. */
/* ------------------------------------------------------------------ */

export function Card({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-card)] border border-black/10 bg-surface shadow-[var(--shadow-card)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Field — label ABOVE the input, error that explains the fix.         */
/* Never placeholder-only.                                             */
/* ------------------------------------------------------------------ */

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export function Field({ label, error, hint, id, className, ...props }: FieldProps) {
  const inputId = id ?? `field-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <div className={className}>
      <label
        htmlFor={inputId}
        className="mb-1.5 block text-sm font-medium text-ink"
      >
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={!!error}
        aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
        className={cn(
          "h-12 w-full rounded-xl border bg-surface px-4 text-[15px] text-ink placeholder:text-muted",
          "transition-colors duration-150 focus:outline-none focus:ring-2",
          error
            ? "border-danger focus:border-danger focus:ring-danger/20"
            : "border-black/15 focus:border-forest focus:ring-forest/15",
        )}
        {...props}
      />
      {error ? (
        <p id={`${inputId}-error`} role="alert" className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chip — section / status pill. Obvious selected state.               */
/* ------------------------------------------------------------------ */

export function Chip({
  active,
  onClick,
  children,
  count,
}: {
  active?: boolean;
  onClick?: () => void;
  children: ReactNode;
  count?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-all duration-150 ease-out active:scale-[0.97]",
        active
          ? "border-forest bg-forest text-white shadow-card"
          : "border-black/10 bg-surface text-ink-soft hover:border-forest/40 hover:text-ink",
      )}
    >
      {children}
      {typeof count === "number" && (
        <span
          className={cn(
            "rounded-full px-1.5 py-0.5 text-xs font-semibold tabular-nums",
            active ? "bg-white/20 text-white" : "bg-sand-soft text-ink-soft",
          )}
        >
          {count}
        </span>
      )}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* EmptyState — teaches the next step instead of a bare "No items".    */
/* ------------------------------------------------------------------ */

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center animate-fade-up">
      <p className="text-[15px] font-semibold text-ink">{title}</p>
      <p className="max-w-xs text-sm leading-relaxed text-muted">{body}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stat — plain numbers. No glow, no gradient, no coloured card.       */
/* The number is the point; the label is quiet.                        */
/* ------------------------------------------------------------------ */

export function Stat({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="rounded-[var(--radius-card)] border border-black/10 bg-surface px-5 py-4 shadow-[var(--shadow-card)]">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-[28px] leading-8 font-bold tabular-nums text-ink">
        {value}
      </p>
      {sub && <p className="mt-1 text-xs text-muted">{sub}</p>}
    </div>
  );
}
