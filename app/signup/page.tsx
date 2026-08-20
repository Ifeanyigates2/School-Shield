"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthFrame, DemoHint, useHydrate } from "@/components/shell";
import { FacebookButton, GoogleButton, PasswordField } from "@/components/auth-fields";
import { Button, Field, Input, Select } from "@/components/ui";
import { Wordmark } from "@/components/brand";
import { useApp } from "@/lib/store";
import type { Role } from "@/lib/types";
import { passwordMeetsPolicy, passwordPolicyMessage } from "@/lib/utils";

export default function SignupPage() {
  useHydrate();
  const { actions } = useApp();
  const router = useRouter();
  const [role, setRole] = useState<Role>("parent");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit() {
    if (!passwordMeetsPolicy(password)) {
      setError(passwordPolicyMessage());
      return;
    }
    setError("");
    if (await actions.startSignup({ role, name, email, phone, password })) router.push("/verify-otp");
  }

  return (
    <AuthFrame>
      <div className="mb-8 lg:hidden">
        <Wordmark />
      </div>
      <h1 className="font-display text-3xl">Create your account</h1>
      <p className="mt-1 text-sm text-mute">We verify the phone with an SMS OTP before profile setup.</p>
      <form
        className="mt-6 space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          await submit();
        }}
      >
        <Field label="I am a">
          <Select value={role} onChange={(e) => setRole(e.target.value as Role)}>
            <option value="parent">Parent / guardian</option>
            <option value="teacher">Teacher</option>
            <option value="admin">School or bus admin</option>
            <option value="super_admin">School super admin</option>
          </Select>
        </Field>
        <Field label="Full name">
          <Input value={name} onChange={(e) => setName(e.target.value)} required />
        </Field>
        <Field label="Email">
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </Field>
        <Field label="Phone number" hint="OTP is simulated in this demo and shown on the next screen.">
          <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+234 …" required />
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
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <GoogleButton>Create with Google</GoogleButton>
        <FacebookButton>Create with Facebook</FacebookButton>
      </div>
      <p className="mt-4 text-sm text-mute">
        Already registered?{" "}
        <Link className="font-semibold text-forest" href="/login">
          Sign in
        </Link>
      </p>
      <div className="mt-4">
        <DemoHint />
      </div>
    </AuthFrame>
  );
}
