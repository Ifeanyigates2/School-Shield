"use client";

import { PageHeader } from "@/components/shell";
import { Badge, Button, Card, Empty } from "@/components/ui";
import { useApp } from "@/lib/store";
import { studentName } from "@/lib/utils";

export default function AdminDelegates() {
  const app = useApp();
  const list = app.pickupPeople;

  return (
    <div>
      <PageHeader
        eyebrow="Approvals"
        title="Designated pick-up photos"
        body="Approve only when the photo matches the named adult. Rejected delegates cannot collect a child."
      />
      {list.length === 0 ? (
        <Empty title="No delegates" body="Parent submissions will land here." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {list.map((p) => (
            <Card key={p.id}>
              <div className="flex gap-4">
                {p.photoDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.photoDataUrl} alt="" className="h-20 w-20 rounded-2xl object-cover" />
                ) : (
                  <div className="grid h-20 w-20 place-items-center rounded-2xl bg-cream text-2xl">
                    {p.name.slice(0, 1)}
                  </div>
                )}
                <div className="flex-1">
                  <div className="flex justify-between gap-2">
                    <p className="font-semibold">{p.name}</p>
                    <Badge tone={p.status === "approved" ? "success" : p.status === "pending" ? "warn" : "danger"}>
                      {p.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-mute">
                    {p.relationship} · {p.phone}
                  </p>
                  <p className="text-xs text-mute">
                    {p.studentIds
                      .map((id) => {
                        const s = app.students.find((x) => x.id === id);
                        return s ? studentName(s) : null;
                      })
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
              </div>
              {p.status === "pending" ? (
                <div className="mt-4 flex gap-2">
                  <Button size="sm" onClick={() => app.actions.reviewPickupPerson(p.id, "approved")}>
                    Approve
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => app.actions.reviewPickupPerson(p.id, "rejected")}>
                    Reject
                  </Button>
                </div>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
