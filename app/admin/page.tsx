"use client";

import { PageHeader } from "@/components/shell";
import { GateKeypad } from "@/components/codes";
import { Card } from "@/components/ui";
import { useApp } from "@/lib/store";
import { studentName } from "@/lib/utils";

export default function AdminHome() {
  const app = useApp();
  const user = app.user!;
  const live = app.codes.filter((c) => c.status === "active");

  return (
    <div>
      <PageHeader
        eyebrow={user.title ?? "School / bus admin"}
        title="Authenticate drop-off & pick-up"
        body="Receive the parent’s code, confirm the child (and delegate photo if any), then the teacher register updates."
      />
      <GateKeypad adminId={user.id} />
      <h2 className="mt-8 font-display text-2xl">Live codes</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {live.length === 0 ? (
          <Card>No active codes. They appear when a parent generates one.</Card>
        ) : (
          live.map((c) => {
            const s = app.students.find((x) => x.id === c.studentId);
            return (
              <Card key={c.id}>
                <p className="font-mono text-xl">{c.code}</p>
                <p className="text-sm text-mute">
                  {s ? studentName(s) : ""} · {c.kind}
                </p>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
