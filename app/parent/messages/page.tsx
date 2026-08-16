"use client";

import { PageHeader } from "@/components/shell";
import { Messenger } from "@/components/comms";
import { Button } from "@/components/ui";
import { useApp } from "@/lib/store";

export default function ParentMessages() {
  const app = useApp();
  const superAdmin = app.users.find((u) => u.role === "super_admin");
  const kids = app.students.filter((s) => s.parentIds.includes(app.user!.id) && s.pickupType === "school_bus");

  return (
    <div>
      <PageHeader
        eyebrow="Inbox"
        title="Messages"
        body="Message class teachers, gate/bus admin, or super admin. Use the alert type for bus delays or unfamiliar staff."
        action={
          superAdmin && kids[0] ? (
            <Button
              variant="secondary"
              onClick={() =>
                app.actions.sendMessage({
                  fromId: app.user!.id,
                  toId: superAdmin.id,
                  relatedStudentId: kids[0].id,
                  alertType: "bus_delay",
                  body: `${kids[0].firstName} was not collected/dropped by the school bus at the agreed time. Please confirm staff and location.`,
                })
              }
            >
              Report bus delay
            </Button>
          ) : null
        }
      />
      <Messenger userId={app.user!.id} role="parent" />
    </div>
  );
}
