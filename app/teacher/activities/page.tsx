"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shell";
import { Button, Card, Field, Input, Select, Textarea } from "@/components/ui";
import { useApp } from "@/lib/store";
import { moodLabel, rosterForTeacher } from "@/lib/selectors";
import { studentName, todayISO } from "@/lib/utils";
import type { DailyActivity } from "@/lib/types";

export default function TeacherActivities() {
  const app = useApp();
  const roster = rosterForTeacher(app, app.user!.id);
  const [studentId, setStudentId] = useState(roster[0]?.id ?? "");
  const [title, setTitle] = useState("Today’s learning");
  const [notes, setNotes] = useState("");
  const [mood, setMood] = useState<DailyActivity["mood"]>("good");
  const mine = app.activities.filter((a) => a.teacherId === app.user!.id);

  return (
    <div>
      <PageHeader
        eyebrow="Feedback tracker"
        title="Daily student activities"
        body="Parents see these notes on their dashboard the moment you post."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-display text-xl">Post a note</h2>
          <div className="mt-4 space-y-3">
            <Field label="Student">
              <Select value={studentId} onChange={(e) => setStudentId(e.target.value)}>
                {roster.map((s) => (
                  <option key={s.id} value={s.id}>
                    {studentName(s)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Title">
              <Input value={title} onChange={(e) => setTitle(e.target.value)} />
            </Field>
            <Field label="Mood">
              <Select value={mood} onChange={(e) => setMood(e.target.value as DailyActivity["mood"])}>
                <option value="great">Great day</option>
                <option value="good">Good</option>
                <option value="okay">Okay</option>
                <option value="needs_support">Needs support</option>
              </Select>
            </Field>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
            <Button
              onClick={() => {
                if (!studentId || !notes.trim()) return;
                app.actions.addActivity({
                  studentId,
                  teacherId: app.user!.id,
                  date: todayISO(),
                  title,
                  notes,
                  mood,
                });
                setNotes("");
              }}
            >
              Share with parent
            </Button>
          </div>
        </Card>
        <div className="space-y-3">
          {mine.map((a) => {
            const s = app.students.find((x) => x.id === a.studentId);
            return (
              <Card key={a.id}>
                <p className="text-xs text-mute">
                  {a.date} · {moodLabel(a.mood)}
                </p>
                <p className="font-semibold">{s ? studentName(s) : ""} — {a.title}</p>
                <p className="mt-1 text-sm text-mute">{a.notes}</p>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
