"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shell";
import { Button, Card, Field, Input, Select, Textarea } from "@/components/ui";
import { useApp } from "@/lib/store";
import { formatDateTime } from "@/lib/utils";
import type { SchoolUpdate } from "@/lib/types";

export default function SuperUpdates() {
  const app = useApp();
  const [audience, setAudience] = useState<SchoolUpdate["audience"]>("parents");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  return (
    <div>
      <PageHeader
        eyebrow="Broadcast"
        title="General updates"
        body="Two boards: information for parents, and information for teachers. Super admin publishes both."
      />
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <h2 className="font-display text-xl">Post an update</h2>
          <div className="mt-4 space-y-3">
            <Field label="Board">
              <Select value={audience} onChange={(e) => setAudience(e.target.value as SchoolUpdate["audience"])}>
                <option value="parents">Parents information</option>
                <option value="teachers">Teachers information</option>
                <option value="all">Both</option>
              </Select>
            </Field>
            <Field label="Title">
              <Input value={title} onChange={(e) => setTitle(e.target.value)} />
            </Field>
            <Textarea value={body} onChange={(e) => setBody(e.target.value)} />
            <Button
              onClick={() => {
                if (!title.trim() || !body.trim()) return;
                app.actions.postUpdate({ audience, title, body, authorId: app.user!.id });
                setTitle("");
                setBody("");
              }}
            >
              Publish
            </Button>
          </div>
        </Card>
        <div className="grid gap-4">
          {(["parents", "teachers"] as const).map((board) => (
            <div key={board}>
              <h3 className="mb-2 font-semibold capitalize">{board} information dashboard</h3>
              <div className="space-y-2">
                {app.updates
                  .filter((u) => u.audience === board || u.audience === "all")
                  .map((u) => (
                    <Card key={u.id}>
                      <p className="text-xs text-mute">{formatDateTime(u.createdAt)}</p>
                      <p className="font-semibold">{u.title}</p>
                      <p className="text-sm text-mute">{u.body}</p>
                    </Card>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
