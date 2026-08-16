"use client";

import { PageHeader } from "@/components/shell";
import { Badge } from "@/components/ui";
import { useApp } from "@/lib/store";
import { classById, rosterForTeacher } from "@/lib/selectors";
import { formatTime, studentName } from "@/lib/utils";

export default function TeacherAttendance() {
  const app = useApp();
  const roster = rosterForTeacher(app, app.user!.id);
  const dates = Array.from(new Set(app.attendance.map((a) => a.date))).sort().reverse().slice(0, 8);

  return (
    <div>
      <PageHeader
        eyebrow="Register"
        title="Class attendance"
        body="You do not mark this by hand. Gate and bus verification writes the record."
      />
      <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-line">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-line text-xs uppercase text-mute">
            <tr>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Class</th>
              {dates.map((d) => (
                <th key={d} className="px-4 py-3">
                  {d.slice(5)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {roster.map((s) => (
              <tr key={s.id} className="border-b border-line/70">
                <td className="px-4 py-3 font-medium">{studentName(s)}</td>
                <td className="px-4 py-3 text-mute">{classById(app, s.classId)?.name}</td>
                {dates.map((d) => {
                  const a = app.attendance.find((x) => x.studentId === s.id && x.date === d);
                  return (
                    <td key={d} className="px-4 py-3">
                      <Badge tone={a && a.status !== "absent" ? "success" : "danger"}>
                        {a?.status === "picked_up" ? "out" : a?.status === "present" ? "in" : "abs"}
                      </Badge>
                      {a?.dropoffAt ? (
                        <span className="block text-[10px] text-mute">{formatTime(a.dropoffAt)}</span>
                      ) : null}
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
