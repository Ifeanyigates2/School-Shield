"use client";

import { AppShell, RoleGuard } from "@/components/shell";

export default function SuperLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard role="super_admin">
      <AppShell role="super_admin">{children}</AppShell>
    </RoleGuard>
  );
}
