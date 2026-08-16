"use client";

import { PageHeader } from "@/components/shell";
import { Badge, Card, Empty } from "@/components/ui";
import { useApp } from "@/lib/store";
import { childrenOf, moodLabel } from "@/lib/selectors";
import { studentName } from "@/lib/utils";

export default function ParentActivities() {
  const app = useApp();
  const kids = childrenOf(app, app.user!.id);
  const ids = new Set(kids.map((k) => k.id));
  const notes = app.activities.filter((a) => ids.has(a.studentId));

  return (
    <div>
      <PageHeader
        eyebrow="Classroom"
        title="Daily activity reports"
        body="Class teachers post mood and notes after the school day. This is the parent view of the same tracker."
      />
      {notes.length === 0 ? (
        <Empty title="No reports yet" body="When a teacher posts, it will appear here and as a notification." />
      ) : (
        <div className="space-y-3">
          {notes.map((n) => {
            const s = app.students.find((x) => x.id === n.studentId);
            const t = app.users.find((u) => u.id === n.teacherId);
            return (
              <Card key={n.id}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{s ? studentName(s) : "Student"}</p>
                    <p className="text-sm text-mute">
                      {n.date} · {t?.name}
                    </p>
                  </div>
                  <Badge tone={n.mood === "needs_support" ? "warn" : "success"}>{moodLabel(n.mood)}</Badge>
                </div>
                <p className="mt-2 font-medium">{n.title}</p>
                <p className="mt-1 text-sm text-mute">{n.notes}</p>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
