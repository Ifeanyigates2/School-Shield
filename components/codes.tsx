"use client";

import { useEffect, useMemo, useState } from "react";
import { Copy, RefreshCw, Share2 } from "lucide-react";
import { Button, Card, Select } from "./ui";
import { useApp } from "@/lib/store";
import { childrenOf } from "@/lib/selectors";
import { studentName } from "@/lib/utils";
import type { VerificationKind } from "@/lib/types";

export function OtpBoxes({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <input
      inputMode="numeric"
      autoComplete="one-time-code"
      maxLength={6}
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
      className="w-full rounded-2xl border border-line bg-white px-4 py-4 text-center font-display text-3xl tracking-[0.4em] text-ink outline-none focus:border-forest focus:ring-4 focus:ring-forest/10"
      placeholder="••••••"
    />
  );
}

export function LiveCodeCard({ parentId }: { parentId: string }) {
  const app = useApp();
  const kids = childrenOf(app, parentId);
  const [studentId, setStudentId] = useState(kids[0]?.id ?? "");
  const [kind, setKind] = useState<VerificationKind>("dropoff");
  const [delegateId, setDelegateId] = useState("");
  const delegates = app.pickupPeople.filter(
    (p) => p.parentId === parentId && p.status === "approved" && (!studentId || p.studentIds.includes(studentId)),
  );
  const live = app.codes.find(
    (c) => c.parentId === parentId && c.studentId === studentId && c.kind === kind && c.status === "active",
  );
  const [left, setLeft] = useState("");

  useEffect(() => {
    if (!live) return;
    const tick = () => {
      const ms = new Date(live.expiresAt).getTime() - Date.now();
      if (ms <= 0) setLeft("Expired");
      else {
        const m = Math.floor(ms / 60000);
        const s = Math.floor((ms % 60000) / 1000);
        setLeft(`${m}:${String(s).padStart(2, "0")} left`);
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [live]);

  const student = kids.find((k) => k.id === studentId);

  return (
    <Card className="bg-forest text-white">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">Live verification</p>
      <h2 className="mt-1 font-display text-2xl">Generate a gate code</h2>
      <p className="mt-1 text-sm text-white/70">Valid for 15 minutes. Share only with school or bus staff at the point of handover.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Select
          className="bg-white/95"
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
        >
          {kids.map((k) => (
            <option key={k.id} value={k.id}>
              {studentName(k)}
            </option>
          ))}
        </Select>
        <Select className="bg-white/95" value={kind} onChange={(e) => setKind(e.target.value as VerificationKind)}>
          <option value="dropoff">Drop-off</option>
          <option value="pickup">Pick-up</option>
        </Select>
      </div>
      {kind === "pickup" ? (
        <Select
          className="mt-3 bg-white/95"
          value={delegateId}
          onChange={(e) => setDelegateId(e.target.value)}
        >
          <option value="">I am collecting myself</option>
          {delegates.map((d) => (
            <option key={d.id} value={d.id}>
              Delegate: {d.name} ({d.relationship})
            </option>
          ))}
        </Select>
      ) : null}
      <Button
        variant="gold"
        className="mt-4 w-full"
        onClick={() =>
          studentId &&
          app.actions.generateCode({
            parentId,
            studentId,
            kind,
            pickupPersonId: delegateId || undefined,
          })
        }
      >
        <RefreshCw className="h-4 w-4" /> Generate {kind === "dropoff" ? "drop-off" : "pick-up"} code
      </Button>
      {live ? (
        <div className="mt-5 rounded-2xl bg-white/10 p-4 text-center">
          <p className="text-xs uppercase tracking-widest text-white/70">
            {student ? studentName(student) : ""} · {kind}
          </p>
          <p className="mt-2 font-display text-5xl tracking-[0.28em]">{live.code}</p>
          <p className="mt-2 text-sm text-gold">{left}</p>
          <div className="mt-4 flex justify-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={async () => {
                await navigator.clipboard.writeText(live.code);
              }}
            >
              <Copy className="h-4 w-4" /> Copy
            </Button>
            {"share" in navigator ? (
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  navigator.share?.({
                    title: "SchoolShield code",
                    text: `SchoolShield ${kind} code for ${student ? studentName(student) : "student"}: ${live.code}`,
                  })
                }
              >
                <Share2 className="h-4 w-4" /> Share
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
    </Card>
  );
}

export function GateKeypad({ adminId }: { adminId: string }) {
  const { actions, codes, students, pickupPeople, users } = useApp();
  const [digits, setDigits] = useState("");
  const [result, setResult] = useState<string | null>(null);

  const preview = useMemo(() => {
    if (digits.length !== 6) return null;
    return codes.find((c) => c.code === digits && c.status === "active");
  }, [codes, digits]);

  function press(n: string) {
    setResult(null);
    setDigits((d) => (d + n).slice(0, 6));
  }

  async function submit() {
    const res = await actions.verifyGateCode(digits, adminId);
    if (res.ok && res.student) {
      setResult(`${res.student.firstName} ${res.kind === "dropoff" ? "checked in" : "checked out"}`);
      setDigits("");
    }
  }

  const student = students.find((s) => s.id === preview?.studentId);
  const delegate = pickupPeople.find((p) => p.id === preview?.pickupPersonId);
  const parent = users.find((u) => u.id === preview?.parentId);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <Card>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-forest">Gate / bus desk</p>
        <h2 className="font-display text-2xl">Enter parent code</h2>
        <p className="mt-1 text-sm text-mute">Ask the parent or marshal for the 6-digit code on their phone.</p>
        <p className="mt-6 text-center font-display text-4xl tracking-[0.4em] text-ink">
          {digits.padEnd(6, "·")}
        </p>
        <div className="mx-auto mt-6 grid max-w-xs grid-cols-3 gap-2">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "✓"].map((n) => (
            <button
              key={n}
              onClick={() => {
                if (n === "C") {
                  setDigits("");
                  setResult(null);
                } else if (n === "✓") submit();
                else press(n);
              }}
              className="h-14 rounded-2xl bg-cream text-lg font-semibold text-ink hover:bg-line"
            >
              {n}
            </button>
          ))}
        </div>
        {result ? <p className="mt-4 text-center font-semibold text-success">{result}</p> : null}
      </Card>
      <Card>
        <h3 className="font-semibold">Code preview</h3>
        {!preview || !student ? (
          <p className="mt-3 text-sm text-mute">Enter all 6 digits to preview the student before confirming.</p>
        ) : (
          <div className="mt-4 space-y-3 text-sm">
            <p>
              <span className="text-mute">Student</span>
              <span className="block font-semibold text-ink">
                {student.firstName} {student.lastName}
              </span>
            </p>
            <p>
              <span className="text-mute">Type</span>
              <span className="block font-semibold capitalize">{preview.kind.replace("dropoff", "drop-off")}</span>
            </p>
            <p>
              <span className="text-mute">Authorising parent</span>
              <span className="block font-semibold">{parent?.name}</span>
            </p>
            {delegate ? (
              <div className="rounded-xl bg-cream p-3">
                <p className="text-xs uppercase tracking-wide text-mute">Designated pick-up</p>
                <div className="mt-2 flex items-center gap-3">
                  {delegate.photoDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={delegate.photoDataUrl} alt="" className="h-14 w-14 rounded-full object-cover" />
                  ) : (
                    <div className="grid h-14 w-14 place-items-center rounded-full bg-forest text-white">
                      {delegate.name.slice(0, 1)}
                    </div>
                  )}
                  <div>
                    <p className="font-semibold">{delegate.name}</p>
                    <p className="text-mute">
                      {delegate.relationship} · {delegate.phone}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-mute">Parent or school-bus handover (no delegate).</p>
            )}
            <Button className="w-full" onClick={submit}>
              Confirm & update attendance
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
