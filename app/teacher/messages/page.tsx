"use client";

import { PageHeader } from "@/components/shell";
import { Messenger } from "@/components/comms";
import { useApp } from "@/lib/store";

export default function TeacherMessages() {
  const { user } = useApp();
  return (
    <div>
      <PageHeader
        eyebrow="Inbox"
        title="Messages"
        body="Parents of your class, gate admin, and super admin. Use late drop-off / pick-up alert types when needed."
      />
      <Messenger userId={user!.id} role="teacher" />
    </div>
  );
}
