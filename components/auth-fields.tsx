"use client";

import { useEffect, useState, type ButtonHTMLAttributes } from "react";
import { Eye, EyeOff, X } from "lucide-react";
import { Button, Field, Input } from "./ui";
import { cn, passwordChecks, ROLE_OPTIONS, roleLabel } from "@/lib/utils";
import type { Role } from "@/lib/types";

const inputCls =
  "w-full rounded-xl border border-line bg-white py-2.5 pl-3.5 pr-11 text-sm text-ink outline-none transition placeholder:text-mute focus:border-forest focus:ring-4 focus:ring-forest/10";

export function PasswordField({
  label,
  value,
  onChange,
  required,
  showRules,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  showRules?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const checks = passwordChecks(value);

  return (
    <div className="space-y-1.5">
      <span className="text-sm font-medium text-ink">{label}</span>
      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          autoComplete={showRules ? "new-password" : "current-password"}
          className={inputCls}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-mute hover:bg-cream hover:text-ink"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {showRules ? (
        <ul className="space-y-1 text-xs">
          <Rule ok={checks.capital} text="At least one capital letter" />
          <Rule ok={checks.number} text="At least one number" />
          <Rule ok={checks.special} text="At least one special character (!@#$…)" />
        </ul>
      ) : null}
    </div>
  );
}

function Rule({ ok, text }: { ok: boolean; text: string }) {
  return (
    <li className={cn(ok ? "text-success" : "text-mute")}>
      {ok ? "✓" : "○"} {text}
    </li>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.46c-.28 1.49-1.12 2.76-2.39 3.61v3h3.86c2.26-2.08 3.56-5.15 3.56-8.85z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.86-3c-1.07.72-2.45 1.15-4.09 1.15-3.14 0-5.8-2.12-6.75-4.97H1.27v3.09C3.25 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.25 14.27c-.24-.72-.38-1.49-.38-2.27s.14-1.55.38-2.27V6.64H1.27C.46 8.24 0 10.06 0 12s.46 3.76 1.27 5.36l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.7 1.27 6.64l3.98 3.09C6.2 6.87 8.86 4.75 12 4.75z"
      />
    </svg>
  );
}

function FacebookMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden>
      <path
        fill="#1877F2"
        d="M24 12.07C24 5.41 18.63 0 12 0S0 5.41 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.05V9.43c0-3.01 1.79-4.67 4.53-4.67 1.31 0 2.69.23 2.69.23v2.95h-1.51c-1.49 0-1.96.93-1.96 1.87v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.09 24 18.1 24 12.07z"
      />
    </svg>
  );
}

export function GoogleButton({
  children,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <Button variant="secondary" type="button" className={cn("w-full", className)} {...props}>
      <GoogleMark />
      {children ?? "Continue with Google"}
    </Button>
  );
}

export function FacebookButton({
  children,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <Button variant="secondary" type="button" className={cn("w-full", className)} {...props}>
      <FacebookMark />
      {children ?? "Continue with Facebook"}
    </Button>
  );
}

export function RolePicker({
  value,
  onChange,
  error,
}: {
  value: Role | "";
  onChange: (role: Role) => void;
  error?: boolean;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-ink">
        I am a <span className="text-danger">*</span>
      </legend>
      <p className="text-xs text-mute">Required. Choose Parent / Guardian if you drop off or collect a child.</p>
      <div className={cn("grid gap-2", error && "rounded-2xl ring-2 ring-danger/50")}>
        {ROLE_OPTIONS.map((opt) => {
          const selected = value === opt.value;
          return (
            <label
              key={opt.value}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-2xl border bg-white px-3.5 py-3 text-left transition",
                selected ? "border-forest ring-4 ring-forest/10" : "border-line hover:border-forest/40",
              )}
            >
              <input
                type="radio"
                name="role"
                value={opt.value}
                checked={selected}
                onChange={() => onChange(opt.value)}
                className="mt-1 accent-forest"
                required
              />
              <span>
                <span className="block text-sm font-semibold">{opt.label}</span>
                <span className="block text-xs text-mute">{opt.hint}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function SocialContinueDialog({
  open,
  provider,
  mode,
  role,
  initialName = "",
  initialEmail = "",
  initialPhone = "",
  busy,
  onClose,
  onContinue,
}: {
  open: boolean;
  provider: "google" | "facebook";
  mode: "login" | "signup";
  role?: Role | "";
  initialName?: string;
  initialEmail?: string;
  initialPhone?: string;
  busy?: boolean;
  onClose: () => void;
  onContinue: (input: { name: string; email: string; phone: string }) => Promise<void>;
}) {
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [phone, setPhone] = useState(initialPhone);
  const brand = provider === "google" ? "Google" : "Facebook";

  useEffect(() => {
    if (!open) return;
    setName(initialName);
    setEmail(initialEmail);
    setPhone(initialPhone);
  }, [open, initialName, initialEmail, initialPhone]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-4 sm:items-center">
      <div className="w-full max-w-md rounded-3xl bg-white p-5 shadow-card ring-1 ring-line">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            {provider === "google" ? <GoogleMark /> : <FacebookMark />}
            <h2 className="font-display text-2xl">Continue with {brand}</h2>
          </div>
          <button type="button" className="rounded-lg p-1.5 text-mute hover:bg-cream" onClick={onClose} aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>
        {mode === "signup" && role ? (
          <p className="mt-2 text-sm text-mute">
            Signing up as <span className="font-semibold text-ink">{roleLabel(role)}</span>. This choice cannot be skipped.
          </p>
        ) : (
          <p className="mt-2 text-sm text-mute">Use the email on your {brand} account to sign in.</p>
        )}
        <form
          className="mt-5 space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            await onContinue({ name, email, phone });
          }}
        >
          {mode === "signup" ? (
            <Field label="Full name">
              <Input value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
            </Field>
          ) : null}
          {mode === "signup" ? (
            <Field label="Phone number" hint="Required. We send the OTP to this number.">
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+234 …" required autoComplete="tel" />
            </Field>
          ) : null}
          <Field label={`${brand} email`} hint={mode === "signup" ? "Optional" : undefined}>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required={mode === "login"}
              autoComplete="email"
            />
          </Field>
          <Button className="w-full" type="submit" disabled={busy}>
            {mode === "signup" ? `Create with ${brand}` : `Continue with ${brand}`}
          </Button>
        </form>
      </div>
    </div>
  );
}
