"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthFrame, DemoHint, useHydrate } from "@/components/shell";
import { FacebookButton, GoogleButton, PasswordField } from "@/components/auth-fields";
import { Button, Field, Input } from "@/components/ui";
import { Wordmark } from "@/components/brand";
import { useApp } from "@/lib/store";
import { DEMO_ACCOUNTS } from "@/lib/seed";
import { homeFor } from "@/lib/utils";

export default function LoginPage() {
  const { actions, user, hydrated } = useApp();
  useHydrate();
  const router = useRouter();
  const [email, setEmail] = useState("ada@greenfield.school");
  const [password, setPassword] = useState("SchoolShield1");

  useEffect(() => {
    if (hydrated && user) router.replace(homeFor(user.role));
  }, [hydrated, user, router]);

  return (
    <AuthFrame>
      <div className="mb-8 lg:hidden">
        <Wordmark />
      </div>
      <h1 className="font-display text-3xl">Sign in</h1>
      <p className="mt-1 text-sm text-mute">Email or phone login is followed by an OTP, the same extra step used at the gate.</p>
      <form
        className="mt-6 space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await actions.login(email, password)) router.push("/verify-otp");
        }}
      >
        <Field label="Email or phone">
          <Input value={email} onChange={(e) => setEmail(e.target.value)} required />
        </Field>
        <PasswordField
          label="Password"
          value={password}
          onChange={setPassword}
          required
        />
        <Button className="w-full" type="submit">
          Send sign-in OTP
        </Button>
      </form>
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <GoogleButton
          onClick={async () => {
            if (await actions.login(email, password)) router.push("/verify-otp");
          }}
        >
          Continue with Google
        </GoogleButton>
        <FacebookButton
          onClick={async () => {
            if (await actions.login(email, password)) router.push("/verify-otp");
          }}
        >
          Continue with Facebook
        </FacebookButton>
      </div>
      <p className="mt-4 text-sm text-mute">
        New to SchoolShield?{" "}
        <Link className="font-semibold text-forest" href="/signup">
          Create an account
        </Link>
      </p>
      <div className="mt-6 space-y-2 rounded-2xl bg-white p-4 ring-1 ring-line">
        <p className="text-xs font-semibold uppercase tracking-wide text-mute">Demo desks</p>
        {DEMO_ACCOUNTS.map((a) => (
          <button
            key={a.email}
            className="block w-full rounded-xl px-2 py-1.5 text-left text-sm hover:bg-cream"
            onClick={async () => {
              if (await actions.demoLogin(a.email)) router.push("/verify-otp");
            }}
          >
            <span className="font-medium">{a.name}</span>
            <span className="block text-xs text-mute">{a.email}</span>
          </button>
        ))}
        <DemoHint />
      </div>
    </AuthFrame>
  );
}
