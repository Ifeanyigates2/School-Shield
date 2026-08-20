import type { Role, Student, User } from "./types";

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

export function sixDigit() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function hueFrom(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h + name.charCodeAt(i) * 17) % 360;
  return h;
}

export function phoneDigits(raw: string) {
  return raw.replace(/\D/g, "");
}

/** Nigeria-first: 0803… → 234803… */
export function normalizeNgPhone(raw: string) {
  let digits = phoneDigits(raw);
  if (digits.startsWith("0") && digits.length === 11) digits = `234${digits.slice(1)}`;
  else if (digits.length === 10) digits = `234${digits}`;
  return digits;
}

export function isValidNgPhone(raw: string) {
  return normalizeNgPhone(raw).length >= 11;
}

export function maskEmail(email?: string) {
  const value = (email ?? "").trim();
  if (!value.includes("@")) return "";
  const [user, domain] = value.split("@");
  const visible = user.slice(0, 1) || "•";
  return `${visible}•••@${domain}`;
}

export function maskPhone(phone?: string) {
  const digits = phoneDigits(phone ?? "");
  if (digits.length < 6) return "";
  return `+${digits.slice(0, 3)} ••• ${digits.slice(-4)}`;
}

export function todayISO(d = new Date()) {
  const tz = "Africa/Lagos";
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(d);
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-NG", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Lagos",
  });
}

export function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-NG", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Lagos",
  });
}

export function formatDateTime(iso: string) {
  return `${formatDate(iso)} · ${formatTime(iso)}`;
}

export function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  return `${days}d ago`;
}

export function studentName(s: Student) {
  return `${s.firstName} ${s.lastName}`;
}

export function homeFor(role: Role) {
  if (role === "parent") return "/parent";
  if (role === "teacher") return "/teacher";
  if (role === "admin") return "/admin";
  return "/super-admin";
}

export const ROLE_OPTIONS: { value: Role; label: string; hint: string }[] = [
  { value: "parent", label: "Parent / Guardian", hint: "Codes for drop-off and pick-up" },
  { value: "teacher", label: "Teacher", hint: "Class register and daily notes" },
  { value: "admin", label: "School or bus admin", hint: "Verify codes at the gate or on the bus" },
  { value: "super_admin", label: "School super admin", hint: "School-wide reports and incidents" },
];

export function isRole(value: string): value is Role {
  return ROLE_OPTIONS.some((r) => r.value === value);
}

export function roleLabel(role: Role) {
  return ROLE_OPTIONS.find((r) => r.value === role)?.label ?? role;
}

export function weekdayDates(count: number, from = new Date()) {
  const dates: string[] = [];
  const d = new Date(from);
  while (dates.length < count) {
    const day = d.getDay();
    if (day !== 0 && day !== 6) dates.push(todayISO(d));
    d.setDate(d.getDate() - 1);
  }
  return dates;
}

export function fileToDataUrl(file: File, max = 360): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();
    reader.onload = () => {
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.onerror = () => resolve(String(reader.result));
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function userById(users: User[], id?: string | null) {
  return users.find((u) => u.id === id);
}

export const DEMO_MASTER_OTP = "000000";
export const DEMO_PASSWORD = "SchoolShield1";
export const STORE_KEY = "schoolshield:v1";
export const STORE_VERSION = 1;

const SPECIAL = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/;

export function passwordChecks(password: string) {
  return {
    capital: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
    special: SPECIAL.test(password),
  };
}

export function passwordMeetsPolicy(password: string) {
  const c = passwordChecks(password);
  return c.capital && c.number && c.special;
}

export function passwordPolicyMessage() {
  return "Password must include at least one capital letter, one number, and one special character.";
}
