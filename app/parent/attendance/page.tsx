"use client";

import { PageHeader } from "@/components/shell";
import { Badge, Card } from "@/components/ui";
import { useApp } from "@/lib/store";
import { childrenOf } from "@/lib/selectors";
import { formatTime, studentName } from "@/lib/utils";

export default function ParentAttendance() {
  const app = useApp();
  const kids = childrenOf(app, app.user!.id);
  const dates = Array.from(new Set(app.attendance.map((a) => a.date))).sort().reverse().slice(0, 10);

  return (
    <div>
      <PageHeader
        eyebrow="Register"
        title="Attendance history"
        body="Present means a verified drop-off. Picked up means a verified collection — parent, delegate, or bus."
      />
      <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-line">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wide text-mute">
            <tr>
              <th className="px-4 py-3">Date</th>
              {kids.map((k) => (
                <th key={k.id} className="px-4 py-3">
                  {k.firstName}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dates.map((d) => (
              <tr key={d} className="border-b border-line/70">
                <td className="px-4 py-3 font-medium">{d}</td>
                {kids.map((k) => {
                  const a = app.attendance.find((x) => x.studentId === k.id && x.date === d);
                  return (
                    <td key={k.id} className="px-4 py-3">
                      <Badge
                        tone={
                          a?.status === "picked_up" || a?.status === "present" ? "success" : "danger"
                        }
                      >
                        {a?.status?.replace("_", " ") ?? "absent"}
                      </Badge>
                      {a?.dropoffAt ? (
                        <span className="mt-1 block text-[11px] text-mute">in {formatTime(a.dropoffAt)}</span>
                      ) : null}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {kids.map((k) => (
          <Card key={k.id}>
            <p className="font-semibold">{studentName(k)}</p>
            <p className="text-sm text-mute">Usual handover: {k.pickupType.replace("_", " ")}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
