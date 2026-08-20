"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell,
  Bus,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  ShieldCheck,
  Star,
  Users,
  BookOpen,
  KeyRound,
  AlertTriangle,
  UserRound,
  Megaphone,
  CalendarCheck,
} from "lucide-react";
import { Wordmark } from "./brand";
import { Avatar, Badge } from "./ui";
import { useApp } from "@/lib/store";
import { cn, homeFor, relativeTime, roleLabel } from "@/lib/utils";
import type { Role } from "@/lib/types";

const NAV: Record<
  Role,
  { href: string; label: string; icon: typeof LayoutDashboard }[]
> = {
  parent: [
    { href: "/parent", label: "Overview", icon: LayoutDashboard },
    { href: "/parent/codes", label: "Drop-off & pick-up", icon: KeyRound },
    { href: "/parent/children", label: "Children", icon: Users },
    { href: "/parent/delegates", label: "Delegates", icon: UserRound },
    { href: "/parent/attendance", label: "Attendance", icon: CalendarCheck },
    { href: "/parent/activities", label: "Daily reports", icon: BookOpen },
    { href: "/parent/incidents", label: "Incidents", icon: AlertTriangle },
    { href: "/parent/messages", label: "Messages", icon: MessageSquare },
    { href: "/parent/updates", label: "School updates", icon: Megaphone },
    { href: "/parent/reviews", label: "Ratings", icon: Star },
  ],
  teacher: [
    { href: "/teacher", label: "Class overview", icon: LayoutDashboard },
    { href: "/teacher/attendance", label: "Attendance", icon: CalendarCheck },
    { href: "/teacher/activities", label: "Daily activities", icon: BookOpen },
    { href: "/teacher/incidents", label: "Incidents", icon: AlertTriangle },
    { href: "/teacher/substitute", label: "Substitute", icon: GraduationCap },
    { href: "/teacher/messages", label: "Messages", icon: MessageSquare },
    { href: "/teacher/updates", label: "School updates", icon: Megaphone },
  ],
  admin: [
    { href: "/admin", label: "Verify codes", icon: ShieldCheck },
    { href: "/admin/delegates", label: "Delegates", icon: UserRound },
    { href: "/admin/log", label: "Gate log", icon: ClipboardList },
    { href: "/admin/messages", label: "Messages", icon: MessageSquare },
  ],
  super_admin: [
    { href: "/super-admin", label: "Command centre", icon: LayoutDashboard },
    { href: "/super-admin/attendance", label: "Attendance reports", icon: CalendarCheck },
    { href: "/super-admin/incidents", label: "Incidents", icon: AlertTriangle },
    { href: "/super-admin/users", label: "People", icon: Users },
    { href: "/super-admin/updates", label: "School updates", icon: Megaphone },
    { href: "/super-admin/reviews", label: "Reviews", icon: Star },
  ],
};

export function Splash() {
  return (
    <div className="grid min-h-screen place-items-center bg-forest text-white">
      <div className="text-center">
        <Wordmark light />
        <p className="mt-6 text-sm text-white/70">Loading your school workspace…</p>
      </div>
    </div>
  );
}

export function RoleGuard({
  role,
  children,
}: {
  role: Role;
  children: React.ReactNode;
}) {
  const { user, hydrated, actions } = useApp();
  const router = useRouter();

  useEffect(() => {
    actions.hydrate();
  }, [actions]);

  useEffect(() => {
    if (!hydrated) return;
    if (!user) router.replace("/login");
    else if (user.role !== role) router.replace(homeFor(user.role));
  }, [hydrated, user, role, router]);

  if (!hydrated || !user || user.role !== role) return <Splash />;
  return <>{children}</>;
}

export function AppShell({
  role,
  children,
}: {
  role: Role;
  children: React.ReactNode;
}) {
  const { user, schoolName, schoolLocation, notifications, actions } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const [notesOpen, setNotesOpen] = useState(false);
  const mine = notifications.filter((n) => n.userId === user?.id);
  const unread = mine.filter((n) => !n.read).length;
  const items = NAV[role];

  function signOut() {
    actions.logout();
    router.push("/");
  }

  return (
    <div className="min-h-screen bg-cream">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] flex-col bg-forest text-white lg:flex">
        <div className="px-5 py-5">
          <Wordmark light />
          <p className="mt-4 text-xs text-white/60">
            {schoolName}
            <span className="block">{schoolLocation}</span>
          </p>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-6">
          {items.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  active ? "bg-white/15 text-white" : "text-white/70 hover:bg-white/10 hover:text-white",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3">
            <Avatar name={user?.name ?? ""} initials={user?.initials} hue={user?.hue} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user?.name}</p>
              <p className="truncate text-xs text-white/60">{roleLabel(role)}</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="lg:pl-[260px]">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-line bg-cream/90 px-4 py-3 backdrop-blur">
          <div className="lg:hidden">
            <Wordmark />
          </div>
          <p className="hidden text-sm text-mute lg:block">
            {role === "admin" ? (
              <span className="inline-flex items-center gap-2">
                <Bus className="h-4 w-4" /> Gate & bus verification
              </span>
            ) : (
              "Nigerian school security & attendance"
            )}
          </p>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setNotesOpen((v) => !v)}
              className="relative rounded-xl bg-white p-2.5 shadow-sm ring-1 ring-line"
            >
              <Bell className="h-4 w-4" />
              {unread ? (
                <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] text-white">
                  {unread}
                </span>
              ) : null}
            </button>
            <Avatar name={user?.name ?? ""} initials={user?.initials} hue={user?.hue} size="sm" />
            <button
              onClick={signOut}
              className="inline-flex items-center gap-2 rounded-xl bg-forest px-3 py-2 text-sm font-semibold text-white hover:bg-forest-deep"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </header>

        {notesOpen ? (
          <div className="fixed right-4 top-16 z-40 w-[min(100%-2rem,380px)] rounded-2xl bg-white p-4 shadow-xl ring-1 ring-line">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-semibold">Notifications</p>
              <button
                className="text-xs font-medium text-forest"
                onClick={() => user && actions.markAllNotificationsRead(user.id)}
              >
                Mark all read
              </button>
            </div>
            <div className="max-h-80 space-y-2 overflow-y-auto">
              {mine.length === 0 ? (
                <p className="text-sm text-mute">No notifications yet.</p>
              ) : (
                mine.slice(0, 12).map((n) => (
                  <Link
                    key={n.id}
                    href={n.href ?? "#"}
                    onClick={() => {
                      actions.markNotificationRead(n.id);
                      setNotesOpen(false);
                    }}
                    className="block rounded-xl p-3 hover:bg-cream"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-ink">{n.title}</p>
                      {!n.read ? <Badge tone="gold">New</Badge> : null}
                    </div>
                    <p className="mt-0.5 text-xs text-mute">{n.body}</p>
                    <p className="mt-1 text-[11px] text-mute">{relativeTime(n.createdAt)}</p>
                  </Link>
                ))
              )}
            </div>
          </div>
        ) : null}

        <main className="px-4 py-6 sm:px-6 lg:px-8">{children}</main>

        <nav className="sticky bottom-0 z-20 grid grid-cols-4 gap-1 border-t border-line bg-white px-2 py-2 lg:hidden">
          {items.slice(0, 4).map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-xl py-2 text-[10px] font-medium",
                  active ? "bg-forest/10 text-forest" : "text-mute",
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label.split(" ")[0]}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  body,
  action,
}: {
  eyebrow?: string;
  title: string;
  body?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-forest">{eyebrow}</p>
        ) : null}
        <h1 className="font-display text-3xl text-ink sm:text-4xl">{title}</h1>
        {body ? <p className="mt-1 max-w-2xl text-sm text-mute">{body}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function AuthFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-forest p-10 text-white lg:flex lg:flex-col">
        <Wordmark light />
        <div className="relative z-10 mt-auto max-w-md">
          <p className="font-display text-4xl leading-tight">Proof at the gate. Attendance in the classroom.</p>
          <p className="mt-4 text-white/75">
            Parents generate a live code. School and bus admins verify it. Teachers see the register update in real time.
          </p>
        </div>
        <div className="pointer-events-none absolute -right-16 -bottom-16 h-72 w-72 rounded-full bg-gold/20 blur-3xl" />
      </div>
      <div className="flex items-center justify-center bg-cream p-6">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}

export function statusTone(status: string) {
  if (status === "resolved" || status === "approved" || status === "present" || status === "picked_up" || status === "used")
    return "success" as const;
  if (status === "open" || status === "pending" || status === "absent") return "danger" as const;
  if (status === "under_resolution" || status === "active") return "warn" as const;
  return "neutral" as const;
}

export function Toaster() {
  const { toasts, actions } = useApp();
  return (
    <div className="pointer-events-none fixed bottom-6 right-6 z-50 flex w-[min(100%-2rem,360px)] flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "pointer-events-auto rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg",
            t.tone === "success" && "bg-forest",
            t.tone === "error" && "bg-danger",
            t.tone === "info" && "bg-ink",
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <span>{t.message}</span>
            <button onClick={() => actions.dismissToast(t.id)} className="text-white/70">
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function useHydrate() {
  const { actions, hydrated } = useApp();
  useEffect(() => {
    actions.hydrate();
  }, [actions]);
  return hydrated;
}

export function DemoHint() {
  return (
    <p className="text-xs text-mute">
      Demo password: <span className="font-mono text-ink">SchoolShield1</span> · OTP:{" "}
      <span className="font-mono text-ink">000000</span>
    </p>
  );
}

