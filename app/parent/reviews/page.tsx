"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shell";
import { Button, Card, Field, Select, Stars, Textarea } from "@/components/ui";
import { useApp } from "@/lib/store";
import { childrenOf, teacherOfStudent } from "@/lib/selectors";
import { formatDate } from "@/lib/utils";

export default function ParentReviews() {
  const app = useApp();
  const kids = childrenOf(app, app.user!.id);
  const teachers = Array.from(
    new Map(
      kids
        .map((k) => teacherOfStudent(app, k))
        .filter(Boolean)
        .map((t) => [t!.id, t!]),
    ).values(),
  );
  const [target, setTarget] = useState<"school" | "teacher">("school");
  const [teacherId, setTeacherId] = useState(teachers[0]?.id ?? "");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const mine = app.reviews.filter((r) => r.parentId === app.user!.id);

  return (
    <div>
      <PageHeader eyebrow="Voice" title="Ratings & reviews" body="Rate the school or a class teacher. Super admin sees the school-wide picture." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-display text-xl">Leave a review</h2>
          <div className="mt-4 space-y-3">
            <Field label="About">
              <Select value={target} onChange={(e) => setTarget(e.target.value as "school" | "teacher")}>
                <option value="school">The school</option>
                <option value="teacher">A teacher</option>
              </Select>
            </Field>
            {target === "teacher" ? (
              <Field label="Teacher">
                <Select value={teacherId} onChange={(e) => setTeacherId(e.target.value)}>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </Select>
              </Field>
            ) : null}
            <Stars value={rating} onChange={setRating} />
            <Textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="What went well, or what should improve?" />
            <Button
              onClick={() => {
                app.actions.addReview({
                  parentId: app.user!.id,
                  target,
                  teacherId: target === "teacher" ? teacherId : undefined,
                  rating,
                  comment,
                });
                setComment("");
              }}
            >
              Publish review
            </Button>
          </div>
        </Card>
        <div className="space-y-3">
          {mine.map((r) => (
            <Card key={r.id}>
              <Stars value={r.rating} />
              <p className="mt-2 text-sm">{r.comment}</p>
              <p className="mt-2 text-xs text-mute">
                {r.target === "teacher" ? app.users.find((u) => u.id === r.teacherId)?.name : "School"} · {formatDate(r.createdAt)}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
