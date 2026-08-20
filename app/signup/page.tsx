"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthFrame, DemoHint, useHydrate } from "@/components/shell";
import {
  FacebookButton,
  GoogleButton,
  PasswordField,
  RolePicker,
  SocialContinueDialog,
} from "@/components/auth-fields";
import { Button, Field, Input } from "@/components/ui";
import { Wordmark } from "@/components/brand";
import { useApp } from "@/lib/store";
import type { Role } from "@/lib/types";
import { passwordMeetsPolicy, passwordPolicyMessage } from "@/lib/utils";

export default function SignupPage() {
  useHydrate();
  const { actions } = useApp();
  const router = useRouter();
  const [role, setRole] = useState<Role | "">("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [roleError, setRoleError] = useState(false);
  const [social, setSocial] = useState<"google" | "facebook" | null>(null);
  const [busy, setBusy] = useState(false);

  function requireRole() {
    if (role) {
      setRoleError(false);
      return true;
    }
    setRoleError(true);
    setError("Select your role first. Parent / Guardian is required if you collect a child.");
    return false;
  }

  async function submit() {
    if (!role) {
      setRoleError(true);
      setError("Select your role first. Parent / Guardian is required if you collect a child.");
      return;
    }
    if (!phone.trim()) {
      setError("Phone number is required");
      return;
    }
    if (!passwordMeetsPolicy(password)) {
      setError(passwordPolicyMessage());
      return;
    }
    setError("");
    if (await actions.startSignup({ role, name, email, phone, password })) router.push("/verify-otp");
  }

  async function continueSocial(input: { name: string; email: string; phone: string }) {
    if (!social) return;
    if (!role) {
      setRoleError(true);
      setError("Select your role first. Parent / Guardian is required if you collect a child.");
      return;
    }
    setBusy(true);
    const ok = await actions.startSocialAuth({
      provider: social,
      mode: "signup",
      role,
      name: input.name,
      email: input.email,
      phone: input.phone,
    });
    setBusy(false);
    if (ok) {
      setSocial(null);
      router.push("/verify-otp");
    }
  }

  return (
    <AuthFrame>
      <div className="mb-8 lg:hidden">
        <Wordmark />
      </div>
      <h1 className="font-display text-3xl">Create your account</h1>
      <p className="mt-1 text-sm text-mute">Choose who you are, then create with Google, Facebook, or your phone number.</p>

      <div className="mt-6">
        <RolePicker
          value={role}
          error={roleError}
          onChange={(next) => {
            setRole(next);
            setRoleError(false);
            setError("");
          }}
        />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <GoogleButton
          onClick={() => {
            if (!requireRole()) return;
            setError("");
            setSocial("google");
          }}
        >
          Create with Google
        </GoogleButton>
        <FacebookButton
          onClick={() => {
            if (!requireRole()) return;
            setError("");
            setSocial("facebook");
          }}
        >
          Create with Facebook
        </FacebookButton>
      </div>

      <div className="my-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-wide text-mute">
        <span className="h-px flex-1 bg-line" />
        or continue with a password
        <span className="h-px flex-1 bg-line" />
      </div>

      <form
        className="space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          await submit();
        }}
      >
        <Field label="Full name">
          <Input value={name} onChange={(e) => setName(e.target.value)} required />
        </Field>
        <Field label="Phone number" hint="Required. We send the OTP to this number.">
          <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+234 …" required autoComplete="tel" />
        </Field>
        <Field label="Email" hint="Optional. If you add one, we email the OTP there.">
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </Field>
        <PasswordField
          label="Password"
          value={password}
          onChange={(v) => {
            setPassword(v);
            setError("");
          }}
          required
          showRules
        />
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <Button className="w-full" type="submit" disabled={!passwordMeetsPolicy(password)}>
          Send verification OTP
        </Button>
      </form>
      <p className="mt-4 text-sm text-mute">
        Already registered?{" "}
        <Link className="font-semibold text-forest" href="/login">
          Sign in
        </Link>
      </p>
      <div className="mt-4">
        <DemoHint />
      </div>
      <SocialContinueDialog
        open={Boolean(social)}
        provider={social ?? "google"}
        mode="signup"
        role={role}
        initialName={name}
        initialEmail={email}
        initialPhone={phone}
        busy={busy}
        onClose={() => setSocial(null)}
        onContinue={continueSocial}
      />
    </AuthFrame>
  );
}
