export type Role = "parent" | "teacher" | "admin" | "super_admin";

export type AuthProvider = "password" | "google" | "facebook";

export type IncidentStatus = "open" | "under_resolution" | "resolved";

export type PickupType = "parent" | "delegate" | "school_bus";

export type VerificationKind = "dropoff" | "pickup";

export type DelegateStatus = "pending" | "approved" | "rejected";

export interface User {
  id: string;
  role: Role;
  name: string;
  email: string;
  phone: string;
  username: string;
  password: string;
  initials: string;
  hue: number;
  verified: boolean;
  idDocumentName?: string;
  classIds: string[];
  isSubstitute?: boolean;
  title?: string;
  authProvider?: AuthProvider;
}

export interface SchoolClass {
  id: string;
  name: string;
  level: "nursery" | "primary" | "secondary";
  teacherId: string;
  substituteTeacherId?: string;
}

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  classId: string;
  parentIds: string[];
  pickupType: PickupType;
  gender: "female" | "male";
  busRoute?: string;
  agreedMorningPickup?: string;
  agreedAfternoonDrop?: string;
}

export interface PickupPerson {
  id: string;
  parentId: string;
  studentIds: string[];
  name: string;
  phone: string;
  relationship: string;
  photoDataUrl?: string;
  status: DelegateStatus;
  createdAt: string;
}

export interface VerificationCode {
  id: string;
  parentId: string;
  studentId: string;
  kind: VerificationKind;
  code: string;
  pickupPersonId?: string;
  createdAt: string;
  expiresAt: string;
  usedAt?: string;
  verifiedBy?: string;
  status: "active" | "used" | "expired";
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  dropoffAt?: string;
  pickupAt?: string;
  dropoffVerifiedBy?: string;
  pickupVerifiedBy?: string;
  method: PickupType;
  status: "absent" | "present" | "picked_up";
}

export interface Incident {
  id: string;
  studentId: string;
  classId: string;
  teacherId: string;
  createdById: string;
  createdByRole: Role;
  description: string;
  status: IncidentStatus;
  teacherResponse?: string;
  superAdminResponse?: string;
  parentResponse?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  fromId: string;
  toId: string;
  body: string;
  createdAt: string;
  read: boolean;
  relatedStudentId?: string;
  alertType?:
    | "late_dropoff"
    | "late_pickup"
    | "bus_delay"
    | "unverified_pickup"
    | "unfamiliar_staff";
}

export interface DailyActivity {
  id: string;
  studentId: string;
  teacherId: string;
  date: string;
  title: string;
  notes: string;
  mood: "great" | "good" | "okay" | "needs_support";
}

export interface SchoolUpdate {
  id: string;
  audience: "parents" | "teachers" | "all";
  title: string;
  body: string;
  createdAt: string;
  authorId: string;
}

export interface Review {
  id: string;
  parentId: string;
  target: "school" | "teacher";
  teacherId?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
  href?: string;
}

export interface PendingAuth {
  email: string;
  phone: string;
  password: string;
  role: Role;
  name?: string;
  otp: string;
  mode: "login" | "signup";
  userId?: string;
  authProvider?: AuthProvider;
  deliveredVia?: Array<"email" | "sms">;
  revealOtp?: boolean;
  otpSentAt?: string;
}

export interface AppState {
  version: number;
  schoolName: string;
  schoolLocation: string;
  users: User[];
  classes: SchoolClass[];
  students: Student[];
  pickupPeople: PickupPerson[];
  codes: VerificationCode[];
  attendance: AttendanceRecord[];
  incidents: Incident[];
  messages: Message[];
  activities: DailyActivity[];
  updates: SchoolUpdate[];
  reviews: Review[];
  notifications: AppNotification[];
  currentUserId: string | null;
  pendingAuth: PendingAuth | null;
}

export type ToastTone = "success" | "error" | "info";

export interface Toast {
  id: string;
  message: string;
  tone: ToastTone;
}
