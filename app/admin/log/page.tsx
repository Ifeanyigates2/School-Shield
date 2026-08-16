"use client";

import { PageHeader } from "@/components/shell";
import { Badge, Button, Card } from "@/components/ui";
import { useApp } from "@/lib/store";
import { formatDateTime, studentName } from "@/lib/utils";

export default function GateLog() {
  const app = useApp();
  const used = app.codes.filter((c) => c.status === "used");
  const parents = app.users.filter((u) => u.role === "parent");

  return (
    <div>
      <PageHeader
        eyebrow="Audit"
        title="Gate & bus log"
        body="Every successful verification. Alert a parent if an unverified adult tries to collect a child."
      />
      <div className="mb-4">
        <p className="mb-2 text-sm font-medium">Quick alert to a parent</p>
        <div className="flex flex-wrap gap-2">
          {parents.slice(0, 4).map((p) => (
            <Button
              key={p.id}
              size="sm"
              variant="secondary"
              onClick={() =>
                app.actions.sendMessage({
                  fromId: app.user!.id,
                  toId: p.id,
                  alertType: "unverified_pickup",
                  body: "An unfamiliar or unverified person asked to collect your child. We did not release them. Please come in person or generate a valid code.",
                })
              }
            >
              Alert {p.name.split(" ")[0]}
            </Button>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        {used.map((c) => {
          const s = app.students.find((x) => x.id === c.studentId);
          const admin = app.users.find((u) => u.id === c.verifiedBy);
          return (
            <Card key={c.id} className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold">{s ? studentName(s) : "Student"}</p>
                <p className="text-sm text-mute">
                  {c.kind} · code {c.code} · {c.usedAt ? formatDateTime(c.usedAt) : ""} · {admin?.name}
                </p>
              </div>
              <Badge tone="success">verified</Badge>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
