"use client";

import { PageHeader } from "@/components/shell";
import { IncidentBoard } from "@/components/comms";
import { useApp } from "@/lib/store";

export default function ParentIncidents() {
  const { user } = useApp();
  return (
    <div>
      <PageHeader
        eyebrow="Safeguarding"
        title="Incidents & feedback"
        body="Status moves from Open to Under resolution to Resolved. Teachers and super admin can respond on the same record."
      />
      <IncidentBoard userId={user!.id} role="parent" />
    </div>
  );
}
