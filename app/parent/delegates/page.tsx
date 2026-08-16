"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shell";
import { Badge, Button, Card, Field, Input, Select } from "@/components/ui";
import { useApp } from "@/lib/store";
import { childrenOf } from "@/lib/selectors";
import { fileToDataUrl, studentName } from "@/lib/utils";

export default function DelegatesPage() {
  const app = useApp();
  const user = app.user!;
  const kids = childrenOf(app, user.id);
  const mine = app.pickupPeople.filter((p) => p.parentId === user.id);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [relationship, setRelationship] = useState("Aunt");
  const [studentIds, setStudentIds] = useState<string[]>(kids[0] ? [kids[0].id] : []);
  const [photo, setPhoto] = useState<string>();

  return (
    <div>
      <PageHeader
        eyebrow="Authorised adults"
        title="Designated pick-up"
        body="Upload a clear photo. School admin must approve before this person can collect a child."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          {mine.map((p) => (
            <Card key={p.id} className="flex gap-4">
              {p.photoDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.photoDataUrl} alt="" className="h-16 w-16 rounded-2xl object-cover" />
              ) : (
                <div className="grid h-16 w-16 place-items-center rounded-2xl bg-forest text-white">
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
                  {p.studentIds.map((id) => {
                    const s = app.students.find((x) => x.id === id);
                    return s ? studentName(s) : id;
                  }).join(", ")}
                </p>
              </div>
            </Card>
          ))}
        </div>
        <Card>
          <h2 className="font-display text-xl">Request a new delegate</h2>
          <div className="mt-4 space-y-3">
            <Field label="Full name">
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label="Phone">
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </Field>
            <Field label="Relationship">
              <Input value={relationship} onChange={(e) => setRelationship(e.target.value)} />
            </Field>
            <Field label="May collect">
              <Select
                multiple
                value={studentIds}
                onChange={(e) =>
                  setStudentIds(Array.from(e.target.selectedOptions).map((o) => o.value))
                }
              >
                {kids.map((k) => (
                  <option key={k.id} value={k.id}>
                    {studentName(k)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Photo of designated person">
              <Input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) setPhoto(await fileToDataUrl(f));
                }}
              />
            </Field>
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt="" className="h-24 w-24 rounded-2xl object-cover" />
            ) : null}
            <Button
              onClick={() => {
                if (!name || !phone || !studentIds.length) return;
                app.actions.addPickupPerson({
                  parentId: user.id,
                  studentIds,
                  name,
                  phone,
                  relationship,
                  photoDataUrl: photo,
                });
                setName("");
                setPhone("");
              }}
            >
              Submit for approval
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
