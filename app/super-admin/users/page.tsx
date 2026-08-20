"use client";

import { PageHeader } from "@/components/shell";
import { Avatar, Badge, Card } from "@/components/ui";
import { useApp } from "@/lib/store";
import { roleLabel } from "@/lib/utils";

export default function SuperUsers() {
  const { users, classes, students } = useApp();
  return (
    <div>
      <PageHeader eyebrow="Directory" title="People & roles" body="Parents, teachers, gate/bus admins, and super admins on this school workspace." />
      <div className="grid gap-3 md:grid-cols-2">
        {users.map((u) => (
          <Card key={u.id} className="flex items-center gap-3">
            <Avatar name={u.name} initials={u.initials} hue={u.hue} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{u.name}</p>
              <p className="truncate text-sm text-mute">
                {[u.phone, u.email].filter(Boolean).join(" · ")}
              </p>
            </div>
            <Badge>{roleLabel(u.role)}</Badge>
          </Card>
        ))}
      </div>
      <h2 className="mt-8 font-display text-2xl">Classes</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {classes.map((c) => (
          <Card key={c.id}>
            <p className="font-semibold">{c.name}</p>
            <p className="text-sm text-mute">
              {users.find((u) => u.id === c.teacherId)?.name} · {students.filter((s) => s.classId === c.id).length} students
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
