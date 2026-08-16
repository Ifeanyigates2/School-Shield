"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shell";
import { Badge, Button, Card, Field, Input, Select } from "@/components/ui";
import { useApp } from "@/lib/store";
import { childrenOf, classById, teacherOfStudent } from "@/lib/selectors";
import { studentName } from "@/lib/utils";
import type { PickupType } from "@/lib/types";

export default function ChildrenPage() {
  const app = useApp();
  const user = app.user!;
  const kids = childrenOf(app, user.id);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [classId, setClassId] = useState(app.classes[0]?.id ?? "");
  const [pickupType, setPickupType] = useState<PickupType>("parent");
  const [busRoute, setBusRoute] = useState("");

  return (
    <div>
      <PageHeader
        eyebrow="Family"
        title="Children"
        body="Map each child to your account. Attendance and incidents follow this mapping."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          {kids.map((k) => {
            const klass = classById(app, k.classId);
            const teacher = teacherOfStudent(app, k);
            return (
              <Card key={k.id}>
                <div className="flex justify-between gap-3">
                  <div>
                    <p className="font-semibold">{studentName(k)}</p>
                    <p className="text-sm text-mute">
                      {klass?.name} · {teacher?.name}
                    </p>
                  </div>
                  <Badge>{k.pickupType.replace("_", " ")}</Badge>
                </div>
                {k.busRoute ? <p className="mt-2 text-sm text-mute">Bus: {k.busRoute}</p> : null}
              </Card>
            );
          })}
        </div>
        <Card>
          <h2 className="font-display text-xl">Add a student</h2>
          <div className="mt-4 space-y-3">
            <Field label="First name">
              <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            </Field>
            <Field label="Last name">
              <Input value={lastName} onChange={(e) => setLastName(e.target.value)} />
            </Field>
            <Field label="Class">
              <Select value={classId} onChange={(e) => setClassId(e.target.value)}>
                {app.classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Usual handover">
              <Select value={pickupType} onChange={(e) => setPickupType(e.target.value as PickupType)}>
                <option value="parent">Parent</option>
                <option value="delegate">Designated adult</option>
                <option value="school_bus">School bus</option>
              </Select>
            </Field>
            {pickupType === "school_bus" ? (
              <Field label="Bus route">
                <Input value={busRoute} onChange={(e) => setBusRoute(e.target.value)} />
              </Field>
            ) : null}
            <Button
              onClick={() => {
                if (!firstName || !lastName) return;
                app.actions.addStudent({
                  firstName,
                  lastName,
                  classId,
                  parentIds: [user.id],
                  pickupType,
                  gender: "female",
                  busRoute: busRoute || undefined,
                });
                setFirstName("");
                setLastName("");
              }}
            >
              Save student
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
