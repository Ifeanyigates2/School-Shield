"use client";

import { PageHeader } from "@/components/shell";
import { LiveCodeCard } from "@/components/codes";
import { Badge, Card, Empty } from "@/components/ui";
import { useApp } from "@/lib/store";
import { formatDateTime, studentName } from "@/lib/utils";

export default function ParentCodesPage() {
  const app = useApp();
  const user = app.user!;
  const mine = app.codes.filter((c) => c.parentId === user.id);

  return (
    <div>
      <PageHeader
        eyebrow="Verification"
        title="Drop-off & pick-up codes"
        body="Each code is single-use and expires in 15 minutes. Designated pick-ups must already be approved."
      />
      <LiveCodeCard parentId={user.id} />
      <h2 className="mt-8 font-display text-2xl">Recent codes</h2>
      <div className="mt-4 space-y-3">
        {mine.length === 0 ? (
          <Empty title="No codes yet" body="Generate a code when you arrive at the school or bus stop." />
        ) : (
          mine.slice(0, 12).map((c) => {
            const s = app.students.find((x) => x.id === c.studentId);
            return (
              <Card key={c.id} className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-lg">{c.code}</p>
                  <p className="text-sm text-mute">
                    {s ? studentName(s) : "Student"} · {c.kind} · {formatDateTime(c.createdAt)}
                  </p>
                </div>
                <Badge tone={c.status === "used" ? "success" : c.status === "active" ? "warn" : "neutral"}>
                  {c.status}
                </Badge>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
