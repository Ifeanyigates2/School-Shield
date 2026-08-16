"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Bus,
  CheckCircle2,
  KeyRound,
  MessageSquare,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Wordmark } from "@/components/brand";
import { Button } from "@/components/ui";
import { useApp } from "@/lib/store";
import { DEMO_ACCOUNTS } from "@/lib/seed";
import { homeFor, roleLabel } from "@/lib/utils";
import { useHydrate } from "@/components/shell";

export default function LandingPage() {
  const router = useRouter();
  const { actions, user, hydrated, dbError } = useApp();
  useHydrate();

  async function enter(email: string) {
    if (await actions.demoLogin(email)) router.push("/verify-otp");
  }

  return (
    <div className="bg-cream text-ink">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Wordmark />
        <div className="flex items-center gap-2">
          {hydrated && user ? (
            <Link href={homeFor(user.role)}>
              <Button>Open dashboard</Button>
            </Link>
          ) : (
            <>
              <Link href="/login" className="hidden sm:block">
                <Button variant="ghost">Sign in</Button>
              </Link>
              <Link href="/signup">
                <Button>Create account</Button>
              </Link>
            </>
          )}
        </div>
      </header>

      {dbError ? (
        <div className="mx-auto max-w-6xl px-5">
          <div className="rounded-2xl bg-white p-4 text-sm ring-1 ring-danger/30">
            <p className="font-semibold text-danger">Connect MongoDB to use live codes across devices</p>
            <p className="mt-1 text-mute">
              Create a free cluster on MongoDB Atlas, then put the connection string in{" "}
              <span className="font-mono">.env.local</span> as <span className="font-mono">MONGODB_URI</span>. Demo
              data is seeded automatically on first request.
            </p>
          </div>
        </div>
      ) : null}

      <section className="relative mx-auto grid max-w-6xl gap-10 px-5 pb-16 pt-6 lg:grid-cols-2 lg:items-center lg:pt-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-forest">
            Built for Nigerian nursery, primary & secondary schools
          </p>
          <h1 className="mt-3 font-display text-4xl leading-[1.1] text-ink sm:text-6xl">
            Proof of every drop-off. Proof of every pick-up.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-mute">
            SchoolShield issues a live code at the gate, verifies designated adults, and writes attendance the moment a child is checked in or out — including school-bus handovers.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/signup">
              <Button size="lg">Start as a parent</Button>
            </Link>
            <Link href="#demo">
              <Button size="lg" variant="secondary">
                Try the live demo
              </Button>
            </Link>
          </div>
          <dl className="mt-10 grid grid-cols-3 gap-4 max-w-lg">
            <div>
              <dt className="text-xs uppercase tracking-wide text-mute">Code life</dt>
              <dd className="font-display text-2xl">15 min</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-mute">Roles</dt>
              <dd className="font-display text-2xl">4</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-mute">Attendance</dt>
              <dd className="font-display text-2xl">Auto</dd>
            </div>
          </dl>
        </div>
        <div className="rounded-[2rem] bg-forest p-6 text-white shadow-xl">
          <p className="text-xs uppercase tracking-[0.18em] text-gold">Parent phone · live code</p>
          <p className="mt-6 text-center font-display text-6xl tracking-[0.28em]">482910</p>
          <p className="mt-2 text-center text-sm text-white/70">Chiamaka Okonkwo · Pick-up · 12:41 left</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {[
              ["Gate admin", "Confirms code, sees delegate photo"],
              ["Teacher register", "Marked present instantly"],
            ].map(([t, b]) => (
              <div key={t} className="rounded-2xl bg-white/10 p-4">
                <p className="font-semibold">{t}</p>
                <p className="mt-1 text-sm text-white/70">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-white py-16">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 md:grid-cols-3">
          {[
            { n: "01", t: "Parent generates a code", b: "Drop-off or pick-up, for yourself, a designated adult, or the school bus." },
            { n: "02", t: "Admin verifies at handover", b: "Gate and bus staff confirm the code and the approved photo if a delegate is collecting." },
            { n: "03", t: "Attendance writes itself", b: "The class teacher’s register updates. Super admin sees school-wide proof." },
          ].map((s) => (
            <div key={s.n}>
              <p className="font-display text-3xl text-gold">{s.n}</p>
              <h3 className="mt-2 font-semibold">{s.t}</h3>
              <p className="mt-2 text-sm text-mute">{s.b}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="font-display text-3xl">Four desks. One chain of custody.</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Users, t: "Parent", b: "Codes, children, delegates, incidents, daily reports." },
            { icon: CheckCircle2, t: "Teacher", b: "Live register, activity notes, substitute cover, late alerts." },
            { icon: KeyRound, t: "School / bus admin", b: "Verify codes, approve delegate photos, flag unverified adults." },
            { icon: ShieldCheck, t: "Super admin", b: "Attendance analytics, escalated incidents, school updates." },
          ].map((c) => (
            <div key={c.t} className="rounded-2xl bg-white p-5 ring-1 ring-line">
              <c.icon className="h-5 w-5 text-forest" />
              <h3 className="mt-3 font-semibold">{c.t}</h3>
              <p className="mt-1 text-sm text-mute">{c.b}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: Bell, t: "Alerts", b: "Late drop-off after 10 AM, late pick-up, bus delays, unfamiliar staff." },
            { icon: MessageSquare, t: "In-app messaging", b: "Parents, teachers, and gate/bus desks in one audit-friendly thread." },
            { icon: Bus, t: "Bus & parent flows", b: "Separate handover types without a second attendance process." },
          ].map((c) => (
            <div key={c.t} className="flex gap-3 rounded-2xl bg-white p-5 ring-1 ring-line">
              <c.icon className="mt-0.5 h-5 w-5 shrink-0 text-gold-deep" />
              <div>
                <h3 className="font-semibold">{c.t}</h3>
                <p className="mt-1 text-sm text-mute">{c.b}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="demo" className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="font-display text-3xl">Open a demo desk</h2>
        <p className="mt-2 text-mute">Password is SchoolShield1. On the next screen use OTP 000000, or the code shown.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {DEMO_ACCOUNTS.map((a) => (
            <button
              key={a.email}
              onClick={() => enter(a.email)}
              className="rounded-2xl bg-white p-5 text-left ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-card"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-forest">{roleLabel(a.role)}</p>
              <p className="mt-1 font-semibold">{a.name}</p>
              <p className="text-sm text-mute">{a.blurb}</p>
              <p className="mt-3 font-mono text-xs text-mute">{a.email}</p>
            </button>
          ))}
        </div>
      </section>

      <footer className="border-t border-line px-5 py-10 text-center text-sm text-mute">
        SchoolShield · Greenfield Academy demo · Deployable on Vercel
      </footer>
    </div>
  );
}
