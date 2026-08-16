"use client";

import { PageHeader } from "@/components/shell";
import { Badge, Button, Card, Stat } from "@/components/ui";
import { useApp } from "@/lib/store";
import { coveringClasses, rosterForTeacher, todayAttendance } from "@/lib/selectors";
import { studentName, todayISO } from "@/lib/utils";

export default function TeacherHome() {
  const app = useApp();
  const user = app.user!;
  const roster = rosterForTeacher(app, user.id);
  const classes = coveringClasses(app, user.id);
  const date = todayISO();
  const present = roster.filter((s) => {
    const a = todayAttendance(app, s.id);
    return a && a.status !== "absent";
  }).length;
  const covering = classes.filter((c) => c.substituteTeacherId === user.id && c.teacherId !== user.id);

  return (
    <div>
      <PageHeader
        eyebrow="Teacher desk"
        title={user.name.split(" ")[0] + "’s class"}
        body="The register fills from verified drop-offs. Use late alerts if children are missing after 10:00 AM or still on site after close."
      />
      {covering.length > 0 ? (
        <Card className="mb-4 bg-gold/20">
          You are covering {covering.map((c) => c.name).join(", ")} as substitute today.
        </Card>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="On roll" value={roster.length} hint={classes.map((c) => c.name).join(", ") || "No class assigned"} />
        <Stat label="Verified in today" value={present} hint={date} />
        <Stat label="Not in" value={roster.length - present} />
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button onClick={() => app.actions.sendLateAlerts(user.id, "late_dropoff")}>Send 10 AM drop-off alerts</Button>
        <Button variant="secondary" onClick={() => app.actions.sendLateAlerts(user.id, "late_pickup")}>
          Send late pick-up alerts
        </Button>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {roster.map((s) => {
          const a = todayAttendance(app, s.id);
          return (
            <Card key={s.id} className="flex items-center justify-between">
              <div>
                <p className="font-semibold">{studentName(s)}</p>
                <p className="text-xs capitalize text-mute">{s.pickupType.replace("_", " ")}</p>
              </div>
              <Badge tone={a && a.status !== "absent" ? "success" : "danger"}>
                {a?.status?.replace("_", " ") ?? "absent"}
              </Badge>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
