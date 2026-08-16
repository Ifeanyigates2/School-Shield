"use client";

import { PageHeader } from "@/components/shell";
import { IncidentBoard } from "@/components/comms";
import { useApp } from "@/lib/store";

export default function SuperIncidents() {
  const { user } = useApp();
  return (
    <div>
      <PageHeader
        eyebrow="Escalations"
        title="Incident resolution"
        body="All school incidents. Update status and record the super-admin response parents will see."
      />
      <IncidentBoard userId={user!.id} role="super_admin" />
    </div>
  );
}
