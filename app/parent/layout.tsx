"use client";

import { AppShell, RoleGuard } from "@/components/shell";

export default function ParentLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard role="parent">
      <AppShell role="parent">{children}</AppShell>
    </RoleGuard>
  );
}
