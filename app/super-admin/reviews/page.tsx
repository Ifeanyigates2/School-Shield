"use client";

import { PageHeader } from "@/components/shell";
import { Card, Stars } from "@/components/ui";
import { useApp } from "@/lib/store";
import { formatDate } from "@/lib/utils";

export default function SuperReviews() {
  const { reviews, users } = useApp();
  const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : "—";
  return (
    <div>
      <PageHeader eyebrow="Voice of parents" title="Ratings & reviews" body={`School average ${avg} / 5 from ${reviews.length} reviews.`} />
      <div className="space-y-3">
        {reviews.map((r) => (
          <Card key={r.id}>
            <Stars value={r.rating} />
            <p className="mt-2">{r.comment}</p>
            <p className="mt-2 text-xs text-mute">
              {users.find((u) => u.id === r.parentId)?.name} · {r.target === "teacher" ? users.find((u) => u.id === r.teacherId)?.name : "School"} · {formatDate(r.createdAt)}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
