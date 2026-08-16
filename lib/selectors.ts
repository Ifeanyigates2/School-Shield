import type { AppState, Role, Student } from "./types";
import { todayISO } from "./utils";

export function teacherClassIds(s: AppState, teacherId: string) {
  const owned = s.classes.filter((c) => c.teacherId === teacherId).map((c) => c.id);
  const covering = s.classes.filter((c) => c.substituteTeacherId === teacherId).map((c) => c.id);
  return Array.from(new Set([...owned, ...covering]));
}

export function childrenOf(s: AppState, parentId: string) {
  return s.students.filter((st) => st.parentIds.includes(parentId));
}

export function classById(s: AppState, id: string) {
  return s.classes.find((c) => c.id === id);
}

export function teacherOfStudent(s: AppState, student: Student) {
  const klass = classById(s, student.classId);
  return s.users.find((u) => u.id === klass?.teacherId);
}

export function todayAttendance(s: AppState, studentId: string) {
  const date = todayISO();
  return s.attendance.find((a) => a.studentId === studentId && a.date === date);
}

export function attendanceRate(records: { status: string }[]) {
  if (!records.length) return 0;
  const present = records.filter((r) => r.status === "present" || r.status === "picked_up").length;
  return Math.round((present / records.length) * 100);
}

export function rosterForTeacher(s: AppState, teacherId: string) {
  const ids = teacherClassIds(s, teacherId);
  return s.students.filter((st) => ids.includes(st.classId));
}

export function coveringClasses(s: AppState, teacherId: string) {
  return s.classes.filter((c) => c.teacherId === teacherId || c.substituteTeacherId === teacherId);
}

export function substitutes(s: AppState) {
  return s.users.filter((u) => u.role === "teacher" && u.isSubstitute);
}

export function conversationPartners(s: AppState, userId: string) {
  const ids = new Set<string>();
  s.messages.forEach((m) => {
    if (m.fromId === userId) ids.add(m.toId);
    if (m.toId === userId) ids.add(m.fromId);
  });
  return s.users.filter((u) => ids.has(u.id));
}

export function thread(s: AppState, a: string, b: string) {
  return s.messages
    .filter((m) => (m.fromId === a && m.toId === b) || (m.fromId === b && m.toId === a))
    .sort((x, y) => +new Date(x.createdAt) - +new Date(y.createdAt));
}

export function unreadCount(s: AppState, userId: string, fromId?: string) {
  return s.messages.filter(
    (m) => m.toId === userId && !m.read && (!fromId || m.fromId === fromId),
  ).length;
}

export function messagingTargets(s: AppState, role: Role, userId: string) {
  if (role === "parent") {
    const kids = childrenOf(s, userId);
    const teacherIds = new Set(
      kids.map((k) => s.classes.find((c) => c.id === k.classId)?.teacherId).filter(Boolean) as string[],
    );
    const admins = s.users.filter((u) => u.role === "admin" || u.role === "super_admin");
    const teachers = s.users.filter((u) => teacherIds.has(u.id));
    return [...teachers, ...admins].filter((u) => u.id !== userId);
  }
  if (role === "teacher") {
    const kids = rosterForTeacher(s, userId);
    const parentIds = new Set(kids.flatMap((k) => k.parentIds));
    return s.users.filter(
      (u) => parentIds.has(u.id) || u.role === "admin" || u.role === "super_admin",
    );
  }
  if (role === "admin") {
    return s.users.filter((u) => u.role === "parent" || u.role === "teacher" || u.role === "super_admin");
  }
  return s.users.filter((u) => u.id !== userId);
}

export function moodLabel(mood: string) {
  if (mood === "great") return "Great day";
  if (mood === "good") return "Good";
  if (mood === "okay") return "Okay";
  return "Needs support";
}
