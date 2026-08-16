"use client";

import { PageHeader } from "@/components/shell";
import { IncidentBoard } from "@/components/comms";
import { useApp } from "@/lib/store";

export default function TeacherIncidents() {
  const { user } = useApp();
  return (
    <div>
      <PageHeader
        eyebrow="Safeguarding"
        title="Incidents"
        body="File a report or respond to a parent. Super admin is copied when status stays open."
      />
      <IncidentBoard userId={user!.id} role="teacher" />
    </div>
  );
}
