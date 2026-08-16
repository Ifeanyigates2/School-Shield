"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthFrame, DemoHint, useHydrate } from "@/components/shell";
import { OtpBoxes } from "@/components/codes";
import { Button } from "@/components/ui";
import { Wordmark } from "@/components/brand";
import { useApp } from "@/lib/store";
import { homeFor } from "@/lib/utils";

export default function VerifyOtpPage() {
  useHydrate();
  const { pendingAuth, actions } = useApp();
  const router = useRouter();
  const [code, setCode] = useState("");

  if (!pendingAuth) {
    return (
      <AuthFrame>
        <h1 className="font-display text-3xl">No OTP pending</h1>
        <p className="mt-2 text-sm text-mute">Start from sign in or sign up.</p>
        <Button className="mt-6" onClick={() => router.push("/login")}>
          Back to sign in
        </Button>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame>
      <div className="mb-8 lg:hidden">
        <Wordmark />
      </div>
      <h1 className="font-display text-3xl">Enter the OTP</h1>
      <p className="mt-2 text-sm text-mute">
        A one-time code was sent to {pendingAuth.phone || pendingAuth.email}. In this demo the SMS is shown below.
      </p>
      <div className="mt-4 rounded-2xl bg-gold/20 px-4 py-3 text-sm">
        <p className="font-semibold text-forest-deep">Simulated SMS</p>
        <p className="mt-1 text-ink">
          Your SchoolShield code is <span className="font-mono text-lg">{pendingAuth.otp}</span>
        </p>
      </div>
      <div className="mt-6">
        <OtpBoxes value={code} onChange={setCode} />
      </div>
      <Button
        className="mt-4 w-full"
        onClick={async () => {
          const role = pendingAuth.role;
          const res = await actions.verifyOtp(code);
          if (!res.ok) return;
          if (res.next === "onboarding") router.push("/onboarding");
          else router.push(homeFor(role));
        }}
      >
        Verify identity
      </Button>
      <Button variant="ghost" className="mt-2 w-full" onClick={() => setCode(pendingAuth.otp)}>
        Fill demo OTP
      </Button>
      <div className="mt-4">
        <DemoHint />
      </div>
    </AuthFrame>
  );
}
