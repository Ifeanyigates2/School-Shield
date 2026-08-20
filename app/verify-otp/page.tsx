"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthFrame, DemoHint, useHydrate } from "@/components/shell";
import { OtpBoxes } from "@/components/codes";
import { Button } from "@/components/ui";
import { Wordmark } from "@/components/brand";
import { useApp } from "@/lib/store";
import { homeFor, maskEmail, maskPhone } from "@/lib/utils";

export default function VerifyOtpPage() {
  useHydrate();
  const { pendingAuth, actions } = useApp();
  const router = useRouter();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);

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

  const emailed = pendingAuth.deliveredVia?.includes("email");
  const dest = [maskEmail(pendingAuth.email), maskPhone(pendingAuth.phone)].filter(Boolean).join(" and ");

  return (
    <AuthFrame>
      <div className="mb-8 lg:hidden">
        <Wordmark />
      </div>
      <h1 className="font-display text-3xl">Enter the OTP</h1>
      <p className="mt-2 text-sm text-mute">
        {emailed
          ? `A one-time code was emailed to ${maskEmail(pendingAuth.email)}. Check inbox and spam.`
          : `We could not email a code${dest ? ` for ${dest}` : ""}. Use the on-screen code, or 000000 in the demo.`}
      </p>
      {pendingAuth.revealOtp && pendingAuth.otp ? (
        <div className="mt-4 rounded-2xl bg-gold/20 px-4 py-3 text-sm">
          <p className="font-semibold text-forest-deep">Code shown because email did not send</p>
          <p className="mt-1 text-ink">
            Your SchoolShield code is <span className="font-mono text-lg">{pendingAuth.otp}</span>
          </p>
        </div>
      ) : null}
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
      <Button
        variant="ghost"
        className="mt-2 w-full"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          await actions.resendOtp();
          setBusy(false);
        }}
      >
        Resend code
      </Button>
      {pendingAuth.revealOtp && pendingAuth.otp ? (
        <Button variant="ghost" className="mt-2 w-full" onClick={() => setCode(pendingAuth.otp)}>
          Fill demo OTP
        </Button>
      ) : null}
      <div className="mt-4">
        <DemoHint />
      </div>
    </AuthFrame>
  );
}
