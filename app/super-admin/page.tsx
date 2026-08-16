"use client";

import { PageHeader } from "@/components/shell";
import { Badge, Button, Card, Stat } from "@/components/ui";
import { useApp } from "@/lib/store";
import { attendanceRate } from "@/lib/selectors";
import { studentName } from "@/lib/utils";

export default function SuperHome() {
  const app = useApp();
  const rate = attendanceRate(app.attendance);
  const open = app.incidents.filter((i) => i.status !== "resolved").length;
  const pending = app.pickupPeople.filter((p) => p.status === "pending").length;
  const bus = app.students.filter((s) => s.pickupType === "school_bus").length;

  const byClass = app.classes.map((c) => {
    const roster = app.students.filter((s) => s.classId === c.id);
    const recs = app.attendance.filter((a) => roster.some((s) => s.id === a.studentId));
    return { name: c.name, rate: attendanceRate(recs), n: roster.length };
  });

  return (
    <div>
      <PageHeader
        eyebrow="School super admin"
        title="Command centre"
        body={`${app.schoolName}, ${app.schoolLocation}. Attendance, incidents, and gate proof in one view.`}
        action={
          <Button variant="secondary" onClick={() => app.actions.resetDemo()}>
            Reset demo data
          </Button>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Attendance (sample week)" value={`${rate}%`} />
        <Stat label="Open incidents" value={open} />
        <Stat label="Delegates pending" value={pending} />
        <Stat label="Bus riders" value={bus} hint={`of ${app.students.length} students`} />
      </div>
      <h2 className="mt-8 font-display text-2xl">Attendance by class</h2>
      <div className="mt-4 space-y-3">
        {byClass.map((c) => (
          <Card key={c.name}>
            <div className="flex items-center justify-between text-sm">
              <p className="font-semibold">
                {c.name} <span className="font-normal text-mute">({c.n})</span>
              </p>
              <p>{c.rate}%</p>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-cream">
              <div className="h-full rounded-full bg-forest" style={{ width: `${c.rate}%` }} />
            </div>
          </Card>
        ))}
      </div>
      <h2 className="mt-8 font-display text-2xl">Needs attention</h2>
      <div className="mt-3 space-y-3">
        {app.incidents
          .filter((i) => i.status !== "resolved")
          .map((i) => {
            const s = app.students.find((x) => x.id === i.studentId);
            return (
              <Card key={i.id} className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{s ? studentName(s) : ""}</p>
                  <p className="line-clamp-2 text-sm text-mute">{i.description}</p>
                </div>
                <Badge tone={i.status === "open" ? "danger" : "warn"}>{i.status.replace("_", " ")}</Badge>
              </Card>
            );
          })}
      </div>
    </div>
  );
}
