"use client";

import Link from "next/link";
import { PageHeader } from "@/components/shell";
import { Badge, Card, Stat } from "@/components/ui";
import { LiveCodeCard } from "@/components/codes";
import { useApp } from "@/lib/store";
import { childrenOf, classById, todayAttendance } from "@/lib/selectors";
import { formatTime, studentName, todayISO } from "@/lib/utils";

export default function ParentHome() {
  const app = useApp();
  const user = app.user!;
  const kids = childrenOf(app, user.id);
  const openInc = app.incidents.filter((i) => {
    const s = app.students.find((x) => x.id === i.studentId);
    return s?.parentIds.includes(user.id) && i.status !== "resolved";
  }).length;

  return (
    <div>
      <PageHeader
        eyebrow="Parent desk"
        title={`Good day, ${user.name.split(" ")[0]}`}
        body="Generate a live code before you reach the gate. Attendance follows the verification automatically."
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Children" value={kids.length} />
        <Stat label="Today" value={todayISO()} hint="Lagos date" />
        <Stat label="Open incidents" value={openInc} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <LiveCodeCard parentId={user.id} />
        <div className="space-y-3">
          {kids.map((k) => {
            const att = todayAttendance(app, k.id);
            const klass = classById(app, k.classId);
            return (
              <Card key={k.id}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{studentName(k)}</p>
                    <p className="text-sm text-mute">
                      {klass?.name} · {k.pickupType.replace("_", " ")}
                    </p>
                  </div>
                  <Badge
                    tone={
                      att?.status === "picked_up"
                        ? "success"
                        : att?.status === "present"
                          ? "info"
                          : "warn"
                    }
                  >
                    {att?.status?.replace("_", " ") ?? "not in yet"}
                  </Badge>
                </div>
                {att?.dropoffAt ? (
                  <p className="mt-2 text-xs text-mute">In {formatTime(att.dropoffAt)}</p>
                ) : null}
              </Card>
            );
          })}
          <Link href="/parent/children" className="block text-sm font-semibold text-forest">
            Manage children →
          </Link>
        </div>
      </div>
    </div>
  );
}
