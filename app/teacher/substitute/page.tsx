"use client";

import { PageHeader } from "@/components/shell";
import { Button, Card, Select } from "@/components/ui";
import { useApp } from "@/lib/store";
import { coveringClasses, substitutes } from "@/lib/selectors";

export default function SubstitutePage() {
  const app = useApp();
  const mine = coveringClasses(app, app.user!.id).filter((c) => c.teacherId === app.user!.id);
  const pool = substitutes(app);

  return (
    <div>
      <PageHeader
        eyebrow="Coverage"
        title="Substitute teacher"
        body="When you are unavailable, assign a colleague from the substitute pool. They receive the class register and incident queue."
      />
      <div className="space-y-4">
        {mine.map((c) => (
          <Card key={c.id} className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-semibold">{c.name}</p>
              <p className="text-sm text-mute">
                Current cover: {app.users.find((u) => u.id === c.substituteTeacherId)?.name ?? "None"}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Select
                value={c.substituteTeacherId ?? ""}
                onChange={(e) => app.actions.assignSubstitute(c.id, e.target.value || undefined)}
              >
                <option value="">No substitute</option>
                {pool.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </Select>
              {c.substituteTeacherId ? (
                <Button variant="secondary" onClick={() => app.actions.assignSubstitute(c.id, undefined)}>
                  Clear
                </Button>
              ) : null}
            </div>
          </Card>
        ))}
        {app.user?.isSubstitute ? (
          <Card className="bg-gold/15">
            You are listed as a substitute. Assigned classes appear on your overview.
          </Card>
        ) : null}
      </div>
    </div>
  );
}
