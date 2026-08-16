"use client";

import { PageHeader } from "@/components/shell";
import { Card, Empty } from "@/components/ui";
import { useApp } from "@/lib/store";
import { formatDateTime } from "@/lib/utils";

export default function ParentUpdates() {
  const { updates, users } = useApp();
  const list = updates.filter((u) => u.audience === "parents" || u.audience === "all");
  return (
    <div>
      <PageHeader
        eyebrow="From the school"
        title="Parents information"
        body="General notices posted by the school super admin."
      />
      {list.length === 0 ? (
        <Empty title="No updates" body="School notices will appear here." />
      ) : (
        <div className="space-y-3">
          {list.map((u) => (
            <Card key={u.id}>
              <p className="text-xs text-mute">{formatDateTime(u.createdAt)} · {users.find((x) => x.id === u.authorId)?.name}</p>
              <h2 className="mt-1 font-display text-2xl">{u.title}</h2>
              <p className="mt-2 text-sm leading-6 text-mute">{u.body}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
