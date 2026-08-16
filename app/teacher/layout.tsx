"use client";

import { AppShell, RoleGuard } from "@/components/shell";

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard role="teacher">
      <AppShell role="teacher">{children}</AppShell>
    </RoleGuard>
  );
}
