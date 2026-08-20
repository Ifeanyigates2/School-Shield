"use client";

import { useSyncExternalStore } from "react";
import { createSeedState, DEMO_ACCOUNTS } from "./seed";
import type {
  AppState,
  DailyActivity,
  IncidentStatus,
  Message,
  PickupPerson,
  Review,
  Role,
  SchoolUpdate,
  Student,
  Toast,
  User,
  VerificationKind,
} from "./types";

const serverSnapshot = createSeedState();
let state: AppState = serverSnapshot;
const listeners = new Set<() => void>();
let toasts: Toast[] = [];
const emptyToasts: Toast[] = [];
let hydrated = false;
let dbError: string | null = null;
let pollTimer: ReturnType<typeof setInterval> | null = null;

function emit() {
  listeners.forEach((l) => l());
}

function emitToasts() {
  listeners.forEach((l) => l());
}

function snapshot(): AppState {
  return state;
}

function getServerSnapshot(): AppState {
  return serverSnapshot;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function pushToast(message: string, tone: Toast["tone"] = "success") {
  if (!message) return;
  const t: Toast = { id: `t_${Math.random().toString(36).slice(2, 8)}`, message, tone };
  toasts = [...toasts, t];
  emitToasts();
  setTimeout(() => {
    toasts = toasts.filter((x) => x.id !== t.id);
    emitToasts();
  }, 4200);
}

function applyState(next: AppState) {
  state = next;
  hydrated = true;
  emit();
}

async function fetchState() {
  const res = await fetch("/api/state", { credentials: "include", cache: "no-store" });
  const data = await res.json();
  if (!res.ok) {
    dbError = data.error || "Could not reach MongoDB";
    hydrated = true;
    emit();
    return null;
  }
  dbError = null;
  applyState(data as AppState);
  return data as AppState;
}

function startPolling() {
  if (typeof window === "undefined" || pollTimer) return;
  pollTimer = setInterval(() => {
    if (document.visibilityState === "visible") fetchState().catch(() => undefined);
  }, 4000);
}

async function postAuth(path: string, body: unknown) {
  const res = await fetch(path, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (data.state) applyState(data.state);
  else if (path.includes("logout")) {
    state = { ...state, currentUserId: null, pendingAuth: null };
    emit();
  }
  if (!data.ok) {
    dbError = res.status === 503 ? data.error : dbError;
    pushToast(data.error || "Request failed", "error");
    return data;
  }
  dbError = null;
  if (data.message) pushToast(data.message, data.tone || "success");
  return data;
}

async function postMutate(action: string, payload: unknown = {}) {
  const res = await fetch("/api/mutate", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, payload }),
  });
  const data = await res.json();
  if (data.state) applyState(data.state);
  if (!data.ok) {
    pushToast(data.error || "Request failed", "error");
    return data;
  }
  if (data.message) pushToast(data.message, data.tone || "success");
  return data;
}

export const actions = {
  async hydrate() {
    if (typeof window === "undefined") return;
    await fetchState();
    startPolling();
  },
  dismissToast(id: string) {
    toasts = toasts.filter((t) => t.id !== id);
    emitToasts();
  },
  async login(email: string, password: string) {
    const data = await postAuth("/api/auth/login", { email, password });
    return Boolean(data.ok);
  },
  async demoLogin(email: string) {
    const data = await postAuth("/api/auth/demo", { email });
    return Boolean(data.ok);
  },
  async startSignup(input: { role: Role; name: string; email: string; phone: string; password: string }) {
    const data = await postAuth("/api/auth/signup", input);
    return Boolean(data.ok);
  },
  async startSocialAuth(input: {
    provider: "google" | "facebook";
    mode: "login" | "signup";
    role?: Role;
    name?: string;
    email: string;
    phone?: string;
  }) {
    const data = await postAuth("/api/auth/social", input);
    return Boolean(data.ok);
  },
  async verifyOtp(code: string) {
    const data = await postAuth("/api/auth/verify-otp", { code });
    if (!data.ok) return { ok: false as const };
    return { ok: true as const, next: data.next as "home" | "onboarding" };
  },
  async resendOtp() {
    const data = await postAuth("/api/auth/resend-otp", {});
    return Boolean(data.ok);
  },
  async completeSignup(input: {
    username: string;
    idDocumentName?: string;
    classId?: string;
    isSubstitute?: boolean;
  }) {
    const data = await postAuth("/api/auth/complete", input);
    return Boolean(data.ok);
  },
  async logout() {
    await postAuth("/api/auth/logout", {});
  },
  async resetDemo() {
    await postMutate("resetDemo");
  },
  async addStudent(input: Omit<Student, "id">) {
    await postMutate("addStudent", input);
  },
  async addPickupPerson(input: Omit<PickupPerson, "id" | "status" | "createdAt">) {
    await postMutate("addPickupPerson", input);
  },
  async reviewPickupPerson(id: string, status: "approved" | "rejected") {
    await postMutate("reviewPickupPerson", { id, status });
  },
  async generateCode(input: {
    parentId: string;
    studentId: string;
    kind: VerificationKind;
    pickupPersonId?: string;
  }) {
    await postMutate("generateCode", input);
  },
  async verifyGateCode(code: string, adminId: string) {
    const data = await postMutate("verifyGateCode", { code, adminId });
    if (!data.ok) return { ok: false as const };
    return { ok: true as const, student: data.student, kind: data.kind };
  },
  async createIncident(input: {
    studentId: string;
    createdById: string;
    createdByRole: Role;
    description: string;
  }) {
    await postMutate("createIncident", input);
  },
  async respondIncident(
    id: string,
    patch: {
      teacherResponse?: string;
      superAdminResponse?: string;
      parentResponse?: string;
      status?: IncidentStatus;
    },
  ) {
    await postMutate("respondIncident", { id, patch });
  },
  async sendMessage(input: Omit<Message, "id" | "createdAt" | "read">) {
    await postMutate("sendMessage", input);
  },
  async markThreadRead(userId: string, otherId: string) {
    await postMutate("markThreadRead", { userId, otherId });
  },
  async sendLateAlerts(teacherId: string, kind: "late_dropoff" | "late_pickup") {
    await postMutate("sendLateAlerts", { teacherId, kind });
  },
  async addActivity(input: Omit<DailyActivity, "id">) {
    await postMutate("addActivity", input);
  },
  async assignSubstitute(classId: string, substituteTeacherId: string | undefined) {
    await postMutate("assignSubstitute", { classId, substituteTeacherId });
  },
  async postUpdate(input: Omit<SchoolUpdate, "id" | "createdAt">) {
    await postMutate("postUpdate", input);
  },
  async addReview(input: Omit<Review, "id" | "createdAt">) {
    await postMutate("addReview", input);
  },
  async markNotificationRead(id: string) {
    await postMutate("markNotificationRead", { id });
  },
  async markAllNotificationsRead(userId: string) {
    await postMutate("markAllNotificationsRead", { userId });
  },
  async updateProfile(userId: string, patch: Partial<Pick<User, "name" | "phone" | "username">>) {
    await postMutate("updateProfile", { userId, patch });
  },
};

export function useApp() {
  const app = useSyncExternalStore(subscribe, snapshot, getServerSnapshot);
  const toastList = useSyncExternalStore(
    subscribe,
    () => toasts,
    () => emptyToasts,
  );
  const user = app.users.find((u) => u.id === app.currentUserId) ?? null;
  return { ...app, user, toasts: toastList, hydrated, dbError, actions, DEMO_ACCOUNTS };
}

export { DEMO_ACCOUNTS };
