"use client";

import { useMemo, useState } from "react";
import { Avatar, Button, Card, Empty, Input, Select } from "./ui";
import { useApp } from "@/lib/store";
import { messagingTargets, thread, unreadCount } from "@/lib/selectors";
import { relativeTime, studentName } from "@/lib/utils";
import type { Role } from "@/lib/types";

export function Messenger({
  userId,
  role,
}: {
  userId: string;
  role: Role;
}) {
  const app = useApp();
  const targets = messagingTargets(app, role, userId);
  const [otherId, setOtherId] = useState(targets[0]?.id ?? "");
  const [body, setBody] = useState("");
  const [alert, setAlert] = useState("");
  const other = app.users.find((u) => u.id === otherId);
  const messages = useMemo(() => (otherId ? thread(app, userId, otherId) : []), [app, userId, otherId]);

  function send() {
    if (!otherId || !body.trim()) return;
    app.actions.sendMessage({
      fromId: userId,
      toId: otherId,
      body: body.trim(),
      alertType: (alert || undefined) as never,
    });
    setBody("");
    setAlert("");
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
      <Card className="p-3">
        <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-mute">People</p>
        <div className="max-h-[520px] space-y-1 overflow-y-auto">
          {targets.map((u) => {
            const unread = unreadCount(app, userId, u.id);
            return (
              <button
                key={u.id}
                onClick={() => {
                  setOtherId(u.id);
                  app.actions.markThreadRead(userId, u.id);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left ${otherId === u.id ? "bg-cream" : "hover:bg-cream/70"}`}
              >
                <Avatar name={u.name} initials={u.initials} hue={u.hue} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{u.name}</span>
                  <span className="block truncate text-xs capitalize text-mute">{u.role.replace("_", " ")}</span>
                </span>
                {unread ? (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-forest text-[10px] text-white">
                    {unread}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </Card>
      <Card className="flex min-h-[520px] flex-col">
        {!other ? (
          <Empty title="No conversations" body="People linked to your children or class will appear here." />
        ) : (
          <>
            <div className="mb-4 flex items-center gap-3 border-b border-line pb-4">
              <Avatar name={other.name} initials={other.initials} hue={other.hue} />
              <div>
                <p className="font-semibold">{other.name}</p>
                <p className="text-xs text-mute">{other.title ?? other.role}</p>
              </div>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto">
              {messages.length === 0 ? (
                <p className="text-sm text-mute">Start a secure in-app thread.</p>
              ) : (
                messages.map((m) => {
                  const mine = m.fromId === userId;
                  return (
                    <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${mine ? "bg-forest text-white" : "bg-cream text-ink"}`}
                      >
                        {m.alertType ? (
                          <p className={`mb-1 text-[10px] uppercase tracking-wide ${mine ? "text-gold" : "text-forest"}`}>
                            {m.alertType.replace(/_/g, " ")}
                          </p>
                        ) : null}
                        <p>{m.body}</p>
                        <p className={`mt-1 text-[10px] ${mine ? "text-white/60" : "text-mute"}`}>
                          {relativeTime(m.createdAt)}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            <div className="mt-4 space-y-2 border-t border-line pt-4">
              <Select value={alert} onChange={(e) => setAlert(e.target.value)}>
                <option value="">Regular message</option>
                {role === "teacher" ? (
                  <>
                    <option value="late_dropoff">Alert: not dropped off after 10:00 AM</option>
                    <option value="late_pickup">Alert: not picked up after close</option>
                  </>
                ) : null}
                {role === "parent" ? (
                  <>
                    <option value="bus_delay">Bus not on time</option>
                    <option value="unfamiliar_staff">Unfamiliar bus staff</option>
                  </>
                ) : null}
                {role === "admin" ? (
                  <option value="unverified_pickup">Unfamiliar / unverified pick-up</option>
                ) : null}
              </Select>
              <div className="flex gap-2">
                <Input
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write a message"
                  onKeyDown={(e) => e.key === "Enter" && send()}
                />
                <Button onClick={send}>Send</Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

export function IncidentStatusLabel({ status }: { status: string }) {
  const map: Record<string, string> = {
    open: "Open",
    under_resolution: "Under resolution",
    resolved: "Resolved",
  };
  return <>{map[status] ?? status}</>;
}

export function IncidentBoard({
  userId,
  role,
}: {
  userId: string;
  role: Role;
}) {
  const app = useApp();
  const { students, classes, users, incidents, actions } = app;
  const [studentId, setStudentId] = useState("");
  const [description, setDescription] = useState("");
  const [filter, setFilter] = useState("all");

  const visible = incidents.filter((inc) => {
    if (role === "parent") {
      const s = students.find((x) => x.id === inc.studentId);
      return s?.parentIds.includes(userId);
    }
    if (role === "teacher") {
      const klass = classes.find((c) => c.id === inc.classId);
      return klass?.teacherId === userId || klass?.substituteTeacherId === userId;
    }
    return true;
  }).filter((inc) => filter === "all" || inc.status === filter);

  const studentOptions =
    role === "parent"
      ? students.filter((s) => s.parentIds.includes(userId))
      : role === "teacher"
        ? students.filter((s) => {
            const c = classes.find((x) => x.id === s.classId);
            return c?.teacherId === userId || c?.substituteTeacherId === userId;
          })
        : students;

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="font-display text-xl">File an incident / feedback</h2>
        <div className="mt-4 grid gap-3">
          <Select value={studentId} onChange={(e) => setStudentId(e.target.value)}>
            <option value="">Select student</option>
            {studentOptions.map((s) => (
              <option key={s.id} value={s.id}>
                {studentName(s)}
              </option>
            ))}
          </Select>
          <textarea
            className="min-h-[120px] w-full rounded-xl border border-line px-3.5 py-2.5 text-sm outline-none focus:border-forest focus:ring-4 focus:ring-forest/10"
            placeholder="Describe what happened"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Button
            disabled={!studentId || !description.trim()}
            onClick={() => {
              actions.createIncident({
                studentId,
                createdById: userId,
                createdByRole: role,
                description: description.trim(),
              });
              setDescription("");
            }}
          >
            Submit report
          </Button>
        </div>
      </Card>
      <div className="flex flex-wrap gap-2">
        {["all", "open", "under_resolution", "resolved"].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full px-3 py-1 text-sm font-medium ${filter === s ? "bg-forest text-white" : "bg-white text-mute ring-1 ring-line"}`}
          >
            {s.replace("_", " ")}
          </button>
        ))}
      </div>
      <div className="space-y-4">
        {visible.length === 0 ? (
          <Empty title="No reports" body="Incident and feedback records will show here." />
        ) : (
          visible.map((inc) => {
            const student = students.find((s) => s.id === inc.studentId);
            const klass = classes.find((c) => c.id === inc.classId);
            const teacher = users.find((u) => u.id === inc.teacherId);
            const author = users.find((u) => u.id === inc.createdById);
            return (
              <Card key={inc.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-ink">{student ? studentName(student) : "Student"}</p>
                    <p className="text-sm text-mute">
                      {klass?.name} · Teacher: {teacher?.name} · Filed by {author?.name}
                    </p>
                  </div>
                  <span className="rounded-full bg-cream px-3 py-1 text-xs font-semibold uppercase tracking-wide">
                    <IncidentStatusLabel status={inc.status} />
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6 text-ink">{inc.description}</p>
                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                  <div className="rounded-xl bg-cream p-3">
                    <dt className="text-xs uppercase text-mute">Teacher response</dt>
                    <dd className="mt-1">{inc.teacherResponse || "—"}</dd>
                  </div>
                  <div className="rounded-xl bg-cream p-3">
                    <dt className="text-xs uppercase text-mute">Super admin response</dt>
                    <dd className="mt-1">{inc.superAdminResponse || "—"}</dd>
                  </div>
                  <div className="rounded-xl bg-cream p-3 sm:col-span-2">
                    <dt className="text-xs uppercase text-mute">Parent response</dt>
                    <dd className="mt-1">{inc.parentResponse || "—"}</dd>
                  </div>
                </dl>
                {(role === "teacher" || role === "super_admin" || role === "parent") && (
                  <IncidentReply incidentId={inc.id} role={role} />
                )}
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}

function IncidentReply({ incidentId, role }: { incidentId: string; role: Role }) {
  const { actions } = useApp();
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  return (
    <div className="mt-4 flex flex-col gap-2 border-t border-line pt-4">
      <textarea
        className="min-h-[72px] w-full rounded-xl border border-line px-3 py-2 text-sm"
        placeholder="Add a response"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {(role === "teacher" || role === "super_admin") && (
        <Select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Keep current status</option>
          <option value="open">Open</option>
          <option value="under_resolution">Under resolution</option>
          <option value="resolved">Resolved</option>
        </Select>
      )}
      <Button
        size="sm"
        className="self-start"
        onClick={() => {
          actions.respondIncident(incidentId, {
            status: (status || undefined) as never,
            teacherResponse: role === "teacher" ? text || undefined : undefined,
            superAdminResponse: role === "super_admin" ? text || undefined : undefined,
            parentResponse: role === "parent" ? text || undefined : undefined,
          });
          setText("");
        }}
      >
        Save response
      </Button>
    </div>
  );
}
