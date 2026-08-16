"use client";

import { PageHeader } from "@/components/shell";
import { Messenger } from "@/components/comms";
import { useApp } from "@/lib/store";

export default function AdminMessages() {
  const { user } = useApp();
  return (
    <div>
      <PageHeader
        eyebrow="Inbox"
        title="Messages"
        body="Parents, teachers, and super admin. Use the unverified pick-up alert when an unknown adult is at the gate."
      />
      <Messenger userId={user!.id} role="admin" />
    </div>
  );
}
