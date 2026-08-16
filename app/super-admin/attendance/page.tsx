"use client";

import { PageHeader } from "@/components/shell";
import { Badge } from "@/components/ui";
import { useApp } from "@/lib/store";
import { classById } from "@/lib/selectors";
import { studentName } from "@/lib/utils";

export default function SuperAttendance() {
  const app = useApp();
  const dates = Array.from(new Set(app.attendance.map((a) => a.date))).sort().reverse();

  return (
    <div>
      <PageHeader
        eyebrow="Reports"
        title="School attendance"
        body="Proof log across nursery, primary, and secondary. Generated from gate and bus verification."
      />
      <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-line">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="border-b border-line text-xs uppercase text-mute">
            <tr>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Class</th>
              <th className="px-4 py-3">Handover</th>
              {dates.slice(0, 5).map((d) => (
                <th key={d} className="px-4 py-3">
                  {d.slice(5)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {app.students.map((s) => (
              <tr key={s.id} className="border-b border-line/70">
                <td className="px-4 py-3 font-medium">{studentName(s)}</td>
                <td className="px-4 py-3">{classById(app, s.classId)?.name}</td>
                <td className="px-4 py-3 capitalize">{s.pickupType.replace("_", " ")}</td>
                {dates.slice(0, 5).map((d) => {
                  const a = app.attendance.find((x) => x.studentId === s.id && x.date === d);
                  return (
                    <td key={d} className="px-4 py-3">
                      <Badge tone={a && a.status !== "absent" ? "success" : "danger"}>
                        {a?.status?.replace("_", " ") ?? "absent"}
                      </Badge>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
