import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import { deliverOtp } from "@/lib/server/otp";
import { getDb, mongoUri } from "@/lib/mongo";
import { createSeedState } from "@/lib/seed";
import type {
  AppNotification,
  AppState,
  AttendanceRecord,
  DailyActivity,
  Incident,
  IncidentStatus,
  Message,
  PendingAuth,
  PickupPerson,
  Review,
  Role,
  AuthProvider,
  SchoolClass,
  SchoolUpdate,
  Student,
  User,
  VerificationCode,
  VerificationKind,
} from "@/lib/types";
import {
  DEMO_MASTER_OTP,
  hueFrom,
  initials,
  isValidNgPhone,
  normalizeNgPhone,
  passwordMeetsPolicy,
  passwordPolicyMessage,
  sixDigit,
  studentName,
  todayISO,
  uid,
} from "@/lib/utils";

type Doc<T extends { id: string }> = T & { _id: string };

function strip<T extends { id: string }>(doc: Doc<T> | T): T {
  const copy = { ...doc } as T & { _id?: string; password?: string };
  delete copy._id;
  return copy;
}

function publicUser(user: User): User {
  return { ...user, password: "" };
}

async function cols() {
  const db = await getDb();
  return {
    meta: db.collection("meta"),
    users: db.collection<Doc<User>>("users"),
    classes: db.collection<Doc<SchoolClass>>("classes"),
    students: db.collection<Doc<Student>>("students"),
    pickupPeople: db.collection<Doc<PickupPerson>>("pickupPeople"),
    codes: db.collection<Doc<VerificationCode>>("codes"),
    attendance: db.collection<Doc<AttendanceRecord>>("attendance"),
    incidents: db.collection<Doc<Incident>>("incidents"),
    messages: db.collection<Doc<Message>>("messages"),
    activities: db.collection<Doc<DailyActivity>>("activities"),
    updates: db.collection<Doc<SchoolUpdate>>("updates"),
    reviews: db.collection<Doc<Review>>("reviews"),
    notifications: db.collection<Doc<AppNotification>>("notifications"),
    pendingAuth: db.collection<Doc<PendingAuth & { id: string }>>("pendingAuth"),
  };
}

async function hashPassword(plain: string) {
  return bcrypt.hash(plain, 10);
}

async function passwordOk(plain: string, stored: string) {
  if (stored.startsWith("$2")) return bcrypt.compare(plain, stored);
  return stored === plain;
}

export async function ensureIndexes() {
  const c = await cols();
  await Promise.all([
    c.users.createIndex({ id: 1 }, { unique: true }),
    c.codes.createIndex({ code: 1, status: 1 }),
    c.attendance.createIndex({ studentId: 1, date: 1 }),
    c.messages.createIndex({ toId: 1, fromId: 1 }),
  ]);
  try {
    await c.users.dropIndex("email_1");
  } catch {
    /* replaced by a partial unique index so blank emails are allowed */
  }
  await c.users.createIndex(
    { email: 1 },
    { unique: true, name: "email_unique_nonempty", partialFilterExpression: { email: { $gt: "" } } },
  );
}

export async function seedDatabase(force = false) {
  try {
    const c = await cols();
    const existing = await c.users.countDocuments();
    if (existing && !force) return { seeded: false, count: existing };
    if (force) {
      await Promise.all([
        c.meta.deleteMany({}),
        c.users.deleteMany({}),
        c.classes.deleteMany({}),
        c.students.deleteMany({}),
        c.pickupPeople.deleteMany({}),
        c.codes.deleteMany({}),
        c.attendance.deleteMany({}),
        c.incidents.deleteMany({}),
        c.messages.deleteMany({}),
        c.activities.deleteMany({}),
        c.updates.deleteMany({}),
        c.reviews.deleteMany({}),
        c.notifications.deleteMany({}),
        c.pendingAuth.deleteMany({}),
      ]);
    }
    const seed = createSeedState();
    const users = await Promise.all(
      seed.users.map(async (u) => ({
        ...u,
        password: await hashPassword(u.password),
        _id: u.id,
      })),
    );
    await c.meta.insertOne({
      _id: "school",
      name: seed.schoolName,
      location: seed.schoolLocation,
      version: seed.version,
    } as never);
    await c.users.insertMany(users);
    await c.classes.insertMany(seed.classes.map((x) => ({ ...x, _id: x.id })));
    await c.students.insertMany(seed.students.map((x) => ({ ...x, _id: x.id })));
    await c.pickupPeople.insertMany(seed.pickupPeople.map((x) => ({ ...x, _id: x.id })));
    await c.attendance.insertMany(seed.attendance.map((x) => ({ ...x, _id: x.id })));
    await c.incidents.insertMany(seed.incidents.map((x) => ({ ...x, _id: x.id })));
    await c.messages.insertMany(seed.messages.map((x) => ({ ...x, _id: x.id })));
    await c.activities.insertMany(seed.activities.map((x) => ({ ...x, _id: x.id })));
    await c.updates.insertMany(seed.updates.map((x) => ({ ...x, _id: x.id })));
    await c.reviews.insertMany(seed.reviews.map((x) => ({ ...x, _id: x.id })));
    await c.notifications.insertMany(seed.notifications.map((x) => ({ ...x, _id: x.id })));
    await ensureIndexes();
    return { seeded: true, count: users.length };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg.includes("E11000") || msg.includes("duplicate")) {
      return { seeded: false, count: -1 };
    }
    throw e;
  }
}

async function expireOldCodes() {
  const c = await cols();
  await c.codes.updateMany(
    { status: "active", expiresAt: { $lt: new Date().toISOString() } },
    { $set: { status: "expired" } },
  );
}

async function insertNotification(n: Omit<AppNotification, "id" | "createdAt" | "read"> & Partial<AppNotification>) {
  const c = await cols();
  const rec: AppNotification = {
    id: n.id ?? uid("n"),
    userId: n.userId,
    title: n.title,
    body: n.body,
    href: n.href,
    read: false,
    createdAt: n.createdAt ?? new Date().toISOString(),
  };
  await c.notifications.insertOne({ ...rec, _id: rec.id });
}

function messagesHome(role?: Role) {
  if (role === "parent") return "/parent/messages";
  if (role === "teacher") return "/teacher/messages";
  if (role === "admin") return "/admin/messages";
  return "/super-admin";
}

export async function loadState(auth: { userId: string | null; pendingId: string | null }): Promise<AppState> {
  if (!mongoUri()) {
    throw new Error("MONGODB_URI is not set");
  }
  await seedDatabase(false);
  await expireOldCodes();
  const c = await cols();
  const meta = await c.meta.findOne({ _id: "school" as never });
  const [
    users,
    classes,
    students,
    pickupPeople,
    codes,
    attendance,
    incidents,
    messages,
    activities,
    updates,
    reviews,
    notifications,
  ] = await Promise.all([
    c.users.find().toArray(),
    c.classes.find().toArray(),
    c.students.find().toArray(),
    c.pickupPeople.find().toArray(),
    c.codes.find().sort({ createdAt: -1 }).toArray(),
    c.attendance.find().sort({ date: -1 }).toArray(),
    c.incidents.find().sort({ createdAt: -1 }).toArray(),
    c.messages.find().sort({ createdAt: 1 }).toArray(),
    c.activities.find().sort({ createdAt: -1 }).toArray(),
    c.updates.find().sort({ createdAt: -1 }).toArray(),
    c.reviews.find().sort({ createdAt: -1 }).toArray(),
    c.notifications.find().sort({ createdAt: -1 }).toArray(),
  ]);
  let pendingAuth: PendingAuth | null = null;
  if (auth.pendingId) {
    const pending = await c.pendingAuth.findOne({ id: auth.pendingId });
    if (pending) pendingAuth = publicPending(strip(pending));
  }
  return {
    version: (meta?.version as number) || 1,
    schoolName: (meta?.name as string) || "Greenfield Academy",
    schoolLocation: (meta?.location as string) || "Lekki, Lagos",
    users: users.map((u) => publicUser(strip(u))),
    classes: classes.map(strip),
    students: students.map(strip),
    pickupPeople: pickupPeople.map(strip),
    codes: codes.map(strip),
    attendance: attendance.map(strip),
    incidents: incidents.map(strip),
    messages: messages.map(strip),
    activities: activities.map(strip),
    updates: updates.map(strip),
    reviews: reviews.map(strip),
    notifications: notifications.map(strip),
    currentUserId: auth.userId,
    pendingAuth,
  };
}

export type AuthResult = {
  ok: boolean;
  error?: string;
  message?: string;
  pendingId?: string | null;
  sessionUserId?: string | null;
  pendingAuth?: PendingAuth | null;
  next?: "home" | "onboarding";
};

export function publicPending(pending: PendingAuth | null): PendingAuth | null {
  if (!pending) return null;
  if (pending.revealOtp) return pending;
  return { ...pending, otp: "" };
}

async function issueOtp(data: Omit<PendingAuth, "otp" | "deliveredVia" | "revealOtp" | "otpSentAt">): Promise<AuthResult> {
  const pending = await startPending(data);
  const delivery = await deliverOtp({
    email: pending.email,
    phone: pending.phone,
    code: pending.otp,
    name: pending.name,
  });
  const revealOtp = !delivery.ok;
  const c = await cols();
  await c.pendingAuth.updateOne(
    { id: pending.id },
    { $set: { deliveredVia: delivery.via, revealOtp, otpSentAt: new Date().toISOString() } },
  );
  const next: PendingAuth = { ...pending, deliveredVia: delivery.via, revealOtp };
  const dest = pending.email?.includes("@") ? pending.email : pending.phone;
  const message = delivery.ok
    ? `OTP sent to ${dest}`
    : delivery.error
      ? `${delivery.error} Use the on-screen code or 000000 for now.`
      : undefined;
  return {
    ok: true,
    pendingId: pending.id,
    pendingAuth: publicPending(next),
    sessionUserId: null,
    message,
  };
}

export async function resendOtp(pendingId: string | null): Promise<AuthResult> {
  if (!pendingId) return { ok: false, error: "No verification in progress" };
  const c = await cols();
  const pending = await c.pendingAuth.findOne({ id: pendingId });
  if (!pending) return { ok: false, error: "No verification in progress" };
  const last = pending.otpSentAt ? new Date(pending.otpSentAt).getTime() : 0;
  if (Date.now() - last < 20000) {
    return { ok: false, error: "Wait a few seconds before requesting another code." };
  }
  const code = sixDigit();
  const delivery = await deliverOtp({
    email: pending.email,
    phone: pending.phone,
    code,
    name: pending.name,
  });
  const revealOtp = !delivery.ok;
  await c.pendingAuth.updateOne(
    { id: pendingId },
    { $set: { otp: code, deliveredVia: delivery.via, revealOtp, otpSentAt: new Date().toISOString() } },
  );
  const next = { ...strip(pending), otp: code, deliveredVia: delivery.via, revealOtp };
  if (!delivery.ok) {
    return {
      ok: true,
      pendingId,
      pendingAuth: publicPending(next),
      message: delivery.error ? `${delivery.error} A new on-screen code is ready.` : "A new code is ready.",
    };
  }
  return {
    ok: true,
    pendingId,
    pendingAuth: publicPending(next),
    message: `OTP sent to ${pending.email}`,
  };
}

async function startPending(data: Omit<PendingAuth, "otp"> & { otp?: string }): Promise<PendingAuth & { id: string }> {
  const c = await cols();
  const rec = {
    id: uid("pend"),
    ...data,
    otp: data.otp ?? sixDigit(),
  };
  await c.pendingAuth.insertOne({ ...rec, _id: rec.id });
  return rec;
}

export async function login(emailOrPhone: string, password: string): Promise<AuthResult> {
  await seedDatabase(false);
  const user = await findUserByLogin(emailOrPhone);
  if (!user || !(await passwordOk(password, user.password))) {
    return { ok: false, error: "Phone, email, or password is incorrect" };
  }
  return issueOtp({
    email: user.email,
    phone: user.phone,
    password,
    role: user.role,
    name: user.name,
    mode: "login",
    userId: user.id,
  });
}

export async function demoLogin(email: string): Promise<AuthResult> {
  const c = await cols();
  await seedDatabase(false);
  const user = await c.users.findOne({ email });
  if (!user) return { ok: false, error: "Demo account not found. Seed MongoDB first." };
  return issueOtp({
    email: user.email,
    phone: user.phone,
    password: "",
    role: user.role,
    name: user.name,
    mode: "login",
    userId: user.id,
  });
}

function generateSocialPassword() {
  return `Ss${randomBytes(12).toString("base64url")}!1`;
}

async function findUserByEmail(email: string) {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !normalized.includes("@")) return null;
  const c = await cols();
  return (
    (await c.users.findOne({ email: normalized })) ||
    (await c.users.findOne({
      email: { $regex: `^${normalized.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
    }))
  );
}

async function findUserByPhone(raw: string) {
  const last10 = normalizeNgPhone(raw).slice(-10);
  if (last10.length < 10) return null;
  const c = await cols();
  const users = await c.users.find({ phone: { $type: "string", $ne: "" } }).toArray();
  return users.find((u) => normalizeNgPhone(u.phone).slice(-10) === last10) ?? null;
}

async function findUserByLogin(raw: string) {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.includes("@")) return findUserByEmail(trimmed);
  return (await findUserByPhone(trimmed)) || findUserByEmail(trimmed);
}

export async function startSignup(input: {
  role: Role;
  name: string;
  email: string;
  phone: string;
  password: string;
}): Promise<AuthResult> {
  await seedDatabase(false);
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const phone = input.phone.trim();
  if (!input.role) {
    return { ok: false, error: "Select your role. Parent / Guardian is required if you collect a child." };
  }
  if (!name) return { ok: false, error: "Enter your full name" };
  if (!phone || !isValidNgPhone(phone)) return { ok: false, error: "Phone number is required" };
  if (await findUserByPhone(phone)) {
    return { ok: false, error: "An account with this phone number already exists" };
  }
  if (email) {
    if (!email.includes("@")) return { ok: false, error: "Enter a valid email, or leave it blank" };
    if (await findUserByEmail(email)) return { ok: false, error: "An account with this email already exists" };
  }
  if (!passwordMeetsPolicy(input.password)) {
    return { ok: false, error: passwordPolicyMessage() };
  }
  return issueOtp({
    ...input,
    name,
    email,
    phone,
    mode: "signup",
    authProvider: "password",
  });
}

export async function startSocialAuth(input: {
  provider: AuthProvider;
  mode: "login" | "signup";
  role?: Role;
  name?: string;
  email: string;
  phone?: string;
}): Promise<AuthResult> {
  await seedDatabase(false);
  const provider = input.provider;
  if (provider !== "google" && provider !== "facebook") {
    return { ok: false, error: "Choose Google or Facebook" };
  }
  const email = input.email.trim().toLowerCase();
  const phone = (input.phone ?? "").trim();
  const brand = provider === "google" ? "Google" : "Facebook";

  if (input.mode === "login") {
    if (!email && !phone) {
      return { ok: false, error: "Enter your phone number or email" };
    }
    const existing = email ? await findUserByEmail(email) : await findUserByPhone(phone);
    if (!existing) {
      return {
        ok: false,
        error: `No SchoolShield account matches that ${email ? "email" : "phone"}. Create an account and select your role first.`,
      };
    }
    return issueOtp({
      email: existing.email,
      phone: existing.phone,
      password: "",
      role: existing.role,
      name: existing.name,
      mode: "login",
      userId: existing.id,
      authProvider: provider,
    });
  }

  if (!input.role) {
    return { ok: false, error: "Select your role first, for example Parent / Guardian." };
  }
  const name = (input.name ?? "").trim();
  if (!name) return { ok: false, error: "Enter the name on your account" };
  if (!phone || !isValidNgPhone(phone)) return { ok: false, error: "Phone number is required" };
  if (await findUserByPhone(phone)) {
    return { ok: false, error: "An account with this phone number already exists. Sign in instead." };
  }
  if (email) {
    if (!email.includes("@")) return { ok: false, error: `Enter a valid ${brand} email, or leave it blank` };
    if (await findUserByEmail(email)) {
      return { ok: false, error: "An account with this email already exists. Sign in instead." };
    }
  }

  return issueOtp({
    email,
    phone,
    password: generateSocialPassword(),
    role: input.role,
    name,
    mode: "signup",
    authProvider: provider,
  });
}

export async function verifyOtp(pendingId: string | null, code: string): Promise<AuthResult> {
  if (!pendingId) return { ok: false, error: "No verification in progress" };
  const c = await cols();
  const pending = await c.pendingAuth.findOne({ id: pendingId });
  if (!pending) return { ok: false, error: "No verification in progress" };
  if (code !== pending.otp && code !== DEMO_MASTER_OTP) {
    return { ok: false, error: "Invalid OTP. Try again or use 000000 in the demo." };
  }
  if (pending.mode === "login" && pending.userId) {
    await c.pendingAuth.deleteOne({ id: pendingId });
    return {
      ok: true,
      next: "home",
      sessionUserId: pending.userId,
      pendingId: null,
      pendingAuth: null,
      message: "Signed in successfully",
    };
  }
  return { ok: true, next: "onboarding", pendingId, pendingAuth: strip(pending) };
}

export async function completeSignup(
  pendingId: string | null,
  input: { username: string; idDocumentName?: string; classId?: string; isSubstitute?: boolean },
): Promise<AuthResult> {
  if (!pendingId) return { ok: false, error: "Start sign-up again" };
  const c = await cols();
  const pending = await c.pendingAuth.findOne({ id: pendingId });
  if (!pending || pending.mode !== "signup") return { ok: false, error: "Start sign-up again" };
  const id = uid("u");
  const user: User = {
    id,
    role: pending.role,
    name: pending.name || "New user",
    email: pending.email,
    phone: pending.phone,
    username: input.username || (pending.email.includes("@") ? pending.email.split("@")[0] : `user${normalizeNgPhone(pending.phone).slice(-8)}`),
    password: await hashPassword(pending.password),
    initials: initials(pending.name || "NU"),
    hue: hueFrom(pending.name || pending.phone || pending.email),
    verified: true,
    idDocumentName: input.idDocumentName,
    classIds: input.classId ? [input.classId] : [],
    isSubstitute: input.isSubstitute,
    authProvider: pending.authProvider || "password",
    title:
      pending.role === "teacher"
        ? input.isSubstitute
          ? "Substitute Teacher"
          : "Class Teacher"
        : pending.role === "admin"
          ? "School / Bus Admin"
          : pending.role === "super_admin"
            ? "School Super Admin"
            : undefined,
  };
  await c.users.insertOne({ ...user, _id: user.id });
  if (pending.role === "teacher" && input.classId && !input.isSubstitute) {
    await c.classes.updateOne({ id: input.classId }, { $set: { teacherId: id } });
  }
  await c.pendingAuth.deleteOne({ id: pendingId });
  return { ok: true, sessionUserId: id, pendingId: null, message: "Profile created" };
}

async function upsertAttendance(
  studentId: string,
  kind: VerificationKind,
  verifiedBy: string,
  method: Student["pickupType"],
) {
  const c = await cols();
  const date = todayISO();
  const existing = await c.attendance.findOne({ studentId, date });
  const now = new Date().toISOString();
  if (existing) {
    await c.attendance.updateOne(
      { id: existing.id },
      {
        $set: {
          method,
          status: kind === "dropoff" ? "present" : "picked_up",
          dropoffAt: kind === "dropoff" ? now : existing.dropoffAt ?? now,
          pickupAt: kind === "pickup" ? now : existing.pickupAt,
          dropoffVerifiedBy: kind === "dropoff" ? verifiedBy : existing.dropoffVerifiedBy,
          pickupVerifiedBy: kind === "pickup" ? verifiedBy : existing.pickupVerifiedBy,
        },
      },
    );
  } else {
    const rec: AttendanceRecord = {
      id: uid("att"),
      studentId,
      date,
      method,
      status: kind === "dropoff" ? "present" : "picked_up",
      dropoffAt: now,
      pickupAt: kind === "pickup" ? now : undefined,
      dropoffVerifiedBy: kind === "dropoff" ? verifiedBy : undefined,
      pickupVerifiedBy: kind === "pickup" ? verifiedBy : undefined,
    };
    await c.attendance.insertOne({ ...rec, _id: rec.id });
  }
}

export type MutateResult = {
  ok: boolean;
  error?: string;
  message?: string;
  tone?: "success" | "error" | "info";
  student?: Student;
  kind?: VerificationKind;
};

export async function mutate(
  action: string,
  payload: Record<string, unknown>,
  userId: string | null,
): Promise<MutateResult> {
  const c = await cols();
  await seedDatabase(false);

  if (action === "resetDemo") {
    await seedDatabase(true);
    return { ok: true, message: "Demo data restored", tone: "info" };
  }

  if (!userId && action !== "resetDemo") {
    return { ok: false, error: "Sign in required" };
  }

  switch (action) {
    case "addStudent": {
      const student: Student = { ...(payload as unknown as Omit<Student, "id">), id: uid("s") };
      await c.students.insertOne({ ...student, _id: student.id });
      return { ok: true, message: `${studentName(student)} added` };
    }
    case "addPickupPerson": {
      const person: PickupPerson = {
        ...(payload as unknown as Omit<PickupPerson, "id" | "status" | "createdAt">),
        id: uid("pp"),
        status: "pending",
        createdAt: new Date().toISOString(),
      };
      await c.pickupPeople.insertOne({ ...person, _id: person.id });
      const admins = await c.users.find({ role: { $in: ["admin", "super_admin"] } }).toArray();
      await Promise.all(
        admins.map((u) =>
          insertNotification({
            userId: u.id,
            title: "Delegate pending approval",
            body: `${person.name} needs photo verification`,
            href: "/admin/delegates",
          }),
        ),
      );
      return { ok: true, message: "Delegate submitted for school approval" };
    }
    case "reviewPickupPerson": {
      const id = String(payload.id);
      const status = payload.status as "approved" | "rejected";
      const person = await c.pickupPeople.findOne({ id });
      if (!person) return { ok: false, error: "Delegate not found" };
      await c.pickupPeople.updateOne({ id }, { $set: { status } });
      await insertNotification({
        userId: person.parentId,
        title: status === "approved" ? "Delegate approved" : "Delegate declined",
        body: `${person.name} was ${status} as a designated pick-up.`,
        href: "/parent/delegates",
      });
      return { ok: true, message: `Delegate ${status}` };
    }
    case "generateCode": {
      const input = payload as {
        parentId: string;
        studentId: string;
        kind: VerificationKind;
        pickupPersonId?: string;
      };
      const rec: VerificationCode = {
        id: uid("code"),
        parentId: userId || input.parentId,
        studentId: input.studentId,
        kind: input.kind,
        pickupPersonId: input.pickupPersonId,
        code: sixDigit(),
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
        status: "active",
      };
      await c.codes.updateMany(
        {
          parentId: rec.parentId,
          studentId: rec.studentId,
          kind: rec.kind,
          status: "active",
        },
        { $set: { status: "expired" } },
      );
      await c.codes.insertOne({ ...rec, _id: rec.id });
      const student = await c.students.findOne({ id: rec.studentId });
      const admins = await c.users.find({ role: "admin" }).toArray();
      await Promise.all(
        admins.map((u) =>
          insertNotification({
            userId: u.id,
            title: `${rec.kind === "dropoff" ? "Drop-off" : "Pick-up"} code generated`,
            body: `${student ? studentName(strip(student)) : "A student"} has a live verification code.`,
            href: "/admin",
          }),
        ),
      );
      return { ok: true, message: `${rec.kind === "dropoff" ? "Drop-off" : "Pick-up"} code ready` };
    }
    case "verifyGateCode": {
      await expireOldCodes();
      const code = String(payload.code ?? "").trim();
      const rec = await c.codes.findOne({ code, status: "active" });
      if (!rec) return { ok: false, error: "Code not found or already used" };
      if (new Date(rec.expiresAt).getTime() < Date.now()) {
        return { ok: false, error: "This code has expired. Ask the parent to generate a new one." };
      }
      if (rec.pickupPersonId) {
        const person = await c.pickupPeople.findOne({ id: rec.pickupPersonId });
        if (person && person.status !== "approved") {
          return { ok: false, error: "This designated pick-up is not approved yet" };
        }
      }
      const studentDoc = await c.students.findOne({ id: rec.studentId });
      if (!studentDoc) return { ok: false, error: "Student record missing" };
      const student = strip(studentDoc);
      const adminId = userId || String(payload.adminId ?? "");
      await c.codes.updateOne(
        { id: rec.id },
        { $set: { status: "used", usedAt: new Date().toISOString(), verifiedBy: adminId } },
      );
      const method: Student["pickupType"] = rec.pickupPersonId ? "delegate" : student.pickupType;
      await upsertAttendance(student.id, rec.kind, adminId, method);
      const klass = await c.classes.findOne({ id: student.classId });
      await insertNotification({
        userId: rec.parentId,
        title: rec.kind === "dropoff" ? "Drop-off verified" : "Pick-up verified",
        body: `${studentName(student)} was ${rec.kind === "dropoff" ? "dropped off" : "picked up"} successfully.`,
        href: "/parent/attendance",
      });
      if (klass) {
        await insertNotification({
          userId: klass.teacherId,
          title: rec.kind === "dropoff" ? "Attendance updated" : "Pick-up recorded",
          body: `${studentName(student)} — ${rec.kind === "dropoff" ? "present" : "picked up"}.`,
          href: "/teacher/attendance",
        });
      }
      return {
        ok: true,
        message: `${studentName(student)} ${rec.kind === "dropoff" ? "checked in" : "checked out"}`,
        student,
        kind: rec.kind,
      };
    }
    case "createIncident": {
      const input = payload as { studentId: string; createdById: string; createdByRole: Role; description: string };
      const studentDoc = await c.students.findOne({ id: input.studentId });
      if (!studentDoc) return { ok: false, error: "Student not found" };
      const student = strip(studentDoc);
      const klass = await c.classes.findOne({ id: student.classId });
      const incident: Incident = {
        id: uid("inc"),
        studentId: student.id,
        classId: student.classId,
        teacherId: klass?.teacherId ?? "",
        createdById: userId || input.createdById,
        createdByRole: input.createdByRole,
        description: input.description,
        status: "open",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await c.incidents.insertOne({ ...incident, _id: incident.id });
      const supers = await c.users.find({ role: "super_admin" }).toArray();
      const targets = new Set(supers.map((u) => u.id));
      if (klass?.teacherId) targets.add(klass.teacherId);
      await Promise.all(
        [...targets]
          .filter((id) => id && id !== incident.createdById)
          .map((id) =>
            insertNotification({
              userId: id,
              title: "New incident report",
              body: `${studentName(student)} — awaiting response`,
              href: "/teacher/incidents",
            }),
          ),
      );
      return { ok: true, message: "Incident submitted" };
    }
    case "respondIncident": {
      const id = String(payload.id);
      const patch = payload.patch as {
        teacherResponse?: string;
        superAdminResponse?: string;
        parentResponse?: string;
        status?: IncidentStatus;
      };
      const inc = await c.incidents.findOne({ id });
      if (!inc) return { ok: false, error: "Incident not found" };
      await c.incidents.updateOne(
        { id },
        { $set: { ...patch, updatedAt: new Date().toISOString() } },
      );
      const student = await c.students.findOne({ id: inc.studentId });
      if (student) {
        await Promise.all(
          student.parentIds.map((pid) =>
            insertNotification({
              userId: pid,
              title: "Incident update",
              body: `Update on ${studentName(strip(student))}`,
              href: "/parent/incidents",
            }),
          ),
        );
      }
      if (inc.teacherId) {
        await insertNotification({
          userId: inc.teacherId,
          title: "Incident update",
          body: "A response was added to an incident.",
          href: "/teacher/incidents",
        });
      }
      return { ok: true, message: "Incident updated" };
    }
    case "sendMessage": {
      const input = payload as Omit<Message, "id" | "createdAt" | "read">;
      const msg: Message = {
        ...input,
        fromId: userId || input.fromId,
        id: uid("m"),
        createdAt: new Date().toISOString(),
        read: false,
      };
      await c.messages.insertOne({ ...msg, _id: msg.id });
      const to = await c.users.findOne({ id: msg.toId });
      await insertNotification({
        userId: msg.toId,
        title: "New message",
        body: msg.body.slice(0, 90),
        href: messagesHome(to?.role),
      });
      const silent = Boolean(payload.silent);
      return { ok: true, message: silent ? undefined : "Message sent" };
    }
    case "markThreadRead": {
      await c.messages.updateMany(
        { toId: userId!, fromId: String(payload.otherId) },
        { $set: { read: true } },
      );
      return { ok: true };
    }
    case "sendLateAlerts": {
      const teacherId = userId!;
      const kind = payload.kind as "late_dropoff" | "late_pickup";
      const classes = (await c.classes.find().toArray()).map(strip);
      const students = (await c.students.find().toArray()).map(strip);
      const attendance = (await c.attendance.find().toArray()).map(strip);
      const classIds = Array.from(
        new Set([
          ...classes.filter((cl) => cl.teacherId === teacherId).map((cl) => cl.id),
          ...classes.filter((cl) => cl.substituteTeacherId === teacherId).map((cl) => cl.id),
        ]),
      );
      const date = todayISO();
      const roster = students.filter((s) => classIds.includes(s.classId));
      let count = 0;
      for (const s of roster) {
        const att = attendance.find((a) => a.studentId === s.id && a.date === date);
        const missing =
          kind === "late_dropoff" ? !att || att.status === "absent" : !att || att.status !== "picked_up";
        if (!missing) continue;
        for (const pid of s.parentIds) {
          await mutate(
            "sendMessage",
            {
              fromId: teacherId,
              toId: pid,
              relatedStudentId: s.id,
              alertType: kind,
              silent: true,
              body:
                kind === "late_dropoff"
                  ? `${s.firstName} has not been verified for drop-off after 10:00 AM. Please confirm.`
                  : `${s.firstName} has not been picked up after close of school. Please generate a code or advise.`,
            },
            teacherId,
          );
          count += 1;
        }
      }
      if (count === 0) return { ok: true, message: "All students are accounted for", tone: "info" };
      return {
        ok: true,
        message: `Sent ${count} ${kind === "late_dropoff" ? "late drop-off" : "late pick-up"} alerts`,
      };
    }
    case "addActivity": {
      const rec: DailyActivity = { ...(payload as Omit<DailyActivity, "id">), id: uid("a") };
      await c.activities.insertOne({ ...rec, _id: rec.id });
      const student = await c.students.findOne({ id: rec.studentId });
      if (student) {
        await Promise.all(
          student.parentIds.map((pid) =>
            insertNotification({
              userId: pid,
              title: "Daily activity posted",
              body: `${student.firstName} — ${rec.title}`,
              href: "/parent/activities",
            }),
          ),
        );
      }
      return { ok: true, message: "Activity posted" };
    }
    case "assignSubstitute": {
      const classId = String(payload.classId);
      const substituteTeacherId = (payload.substituteTeacherId as string | undefined) || undefined;
      await c.classes.updateOne(
        { id: classId },
        substituteTeacherId
          ? { $set: { substituteTeacherId } }
          : { $unset: { substituteTeacherId: "" } },
      );
      if (substituteTeacherId) {
        await insertNotification({
          userId: substituteTeacherId,
          title: "You were assigned as substitute",
          body: "You can now cover this class.",
          href: "/teacher",
        });
      }
      return { ok: true, message: substituteTeacherId ? "Substitute assigned" : "Substitute cleared" };
    }
    case "postUpdate": {
      const rec: SchoolUpdate = {
        ...(payload as Omit<SchoolUpdate, "id" | "createdAt">),
        id: uid("up"),
        createdAt: new Date().toISOString(),
        authorId: userId || String((payload as { authorId?: string }).authorId ?? ""),
      };
      await c.updates.insertOne({ ...rec, _id: rec.id });
      const audienceRoles: Role[] =
        rec.audience === "all" ? ["parent", "teacher"] : rec.audience === "parents" ? ["parent"] : ["teacher"];
      const audience = await c.users.find({ role: { $in: audienceRoles } }).toArray();
      await Promise.all(
        audience.map((u) =>
          insertNotification({
            userId: u.id,
            title: rec.title,
            body: rec.body.slice(0, 100),
            href: u.role === "parent" ? "/parent/updates" : "/teacher",
          }),
        ),
      );
      return { ok: true, message: "Update published" };
    }
    case "addReview": {
      const rec: Review = {
        ...(payload as Omit<Review, "id" | "createdAt">),
        id: uid("r"),
        createdAt: new Date().toISOString(),
      };
      await c.reviews.insertOne({ ...rec, _id: rec.id });
      return { ok: true, message: "Thank you for the review" };
    }
    case "markNotificationRead": {
      await c.notifications.updateOne({ id: String(payload.id) }, { $set: { read: true } });
      return { ok: true };
    }
    case "markAllNotificationsRead": {
      await c.notifications.updateMany({ userId: userId! }, { $set: { read: true } });
      return { ok: true };
    }
    case "updateProfile": {
      const patch = payload.patch as Partial<Pick<User, "name" | "phone" | "username">>;
      const next: Record<string, string> = { ...patch };
      if (patch.name) next.initials = initials(patch.name);
      await c.users.updateOne({ id: userId! }, { $set: next });
      return { ok: true, message: "Profile saved" };
    }
    default:
      return { ok: false, error: `Unknown action: ${action}` };
  }
}
