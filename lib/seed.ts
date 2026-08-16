import type {
  AppState,
  AttendanceRecord,
  DailyActivity,
  Incident,
  Message,
  PickupPerson,
  Review,
  SchoolClass,
  SchoolUpdate,
  Student,
  User,
} from "./types";
import { DEMO_PASSWORD, initials, hueFrom, todayISO } from "./utils";

function u(
  id: string,
  role: User["role"],
  name: string,
  email: string,
  phone: string,
  extra: Partial<User> = {},
): User {
  return {
    id,
    role,
    name,
    email,
    phone,
    username: email.split("@")[0],
    password: DEMO_PASSWORD,
    initials: initials(name),
    hue: hueFrom(name),
    verified: true,
    classIds: [],
    ...extra,
  };
}

const users: User[] = [
  u("u_ada", "parent", "Adaeze Okonkwo", "ada@greenfield.school", "+234 803 441 2291"),
  u("u_ibrahim", "parent", "Ibrahim Musa", "ibrahim@greenfield.school", "+234 809 112 8844"),
  u("u_chioma", "parent", "Chioma Nwankwo", "chioma@greenfield.school", "+234 701 555 0192"),
  u(
    "u_folake",
    "teacher",
    "Folake Adeyemi",
    "folake@greenfield.school",
    "+234 802 300 1188",
    { title: "Class Teacher", classIds: ["c_p3"] },
  ),
  u(
    "u_chinedu",
    "teacher",
    "Chinedu Eze",
    "chinedu@greenfield.school",
    "+234 803 900 4410",
    { title: "Class Teacher", classIds: ["c_jss2"] },
  ),
  u(
    "u_amina",
    "teacher",
    "Amina Yusuf",
    "amina@greenfield.school",
    "+234 805 221 7730",
    { title: "Class Teacher", classIds: ["c_n2"] },
  ),
  u(
    "u_samuel",
    "teacher",
    "Samuel Okoro",
    "samuel@greenfield.school",
    "+234 806 440 2299",
    { title: "Class Teacher", classIds: ["c_sss1"] },
  ),
  u(
    "u_blessing",
    "teacher",
    "Blessing Okoro",
    "blessing@greenfield.school",
    "+234 701 882 3344",
    { title: "Substitute Teacher", isSubstitute: true, classIds: [] },
  ),
  u(
    "u_tunde",
    "admin",
    "Tunde Bakare",
    "tunde@greenfield.school",
    "+234 809 330 1010",
    { title: "Gate / School Admin" },
  ),
  u(
    "u_aisha",
    "admin",
    "Aisha Bello",
    "aisha@greenfield.school",
    "+234 808 220 6677",
    { title: "School Bus Admin" },
  ),
  u(
    "u_ngozi",
    "super_admin",
    "Dr. Ngozi Nwosu",
    "ngozi@greenfield.school",
    "+234 802 111 0002",
    { title: "School Super Admin" },
  ),
];

const classes: SchoolClass[] = [
  { id: "c_n2", name: "Nursery 2", level: "nursery", teacherId: "u_amina" },
  { id: "c_p3", name: "Primary 3", level: "primary", teacherId: "u_folake" },
  { id: "c_jss2", name: "JSS 2", level: "secondary", teacherId: "u_chinedu" },
  { id: "c_sss1", name: "SSS 1", level: "secondary", teacherId: "u_samuel" },
];

const students: Student[] = [
  { id: "s_chiamaka", firstName: "Chiamaka", lastName: "Okonkwo", classId: "c_p3", parentIds: ["u_ada"], pickupType: "parent", gender: "female" },
  { id: "s_david", firstName: "David", lastName: "Okonkwo", classId: "c_n2", parentIds: ["u_ada"], pickupType: "parent", gender: "male" },
  { id: "s_fatima", firstName: "Fatima", lastName: "Musa", classId: "c_jss2", parentIds: ["u_ibrahim"], pickupType: "school_bus", gender: "female", busRoute: "Lekki Route A", agreedMorningPickup: "06:45", agreedAfternoonDrop: "15:40" },
  { id: "s_yusuf", firstName: "Yusuf", lastName: "Musa", classId: "c_p3", parentIds: ["u_ibrahim"], pickupType: "school_bus", gender: "male", busRoute: "Lekki Route A", agreedMorningPickup: "06:45", agreedAfternoonDrop: "15:40" },
  { id: "s_kamsi", firstName: "Kamsi", lastName: "Nwankwo", classId: "c_p3", parentIds: ["u_chioma"], pickupType: "delegate", gender: "male" },
  { id: "s_zainab", firstName: "Zainab", lastName: "Nwankwo", classId: "c_sss1", parentIds: ["u_chioma"], pickupType: "parent", gender: "female" },
  { id: "s_tola", firstName: "Tola", lastName: "Adeyemi", classId: "c_p3", parentIds: ["u_ada"], pickupType: "parent", gender: "female" },
  { id: "s_emeka", firstName: "Emeka", lastName: "Okafor", classId: "c_jss2", parentIds: ["u_ibrahim"], pickupType: "parent", gender: "male" },
  { id: "s_halima", firstName: "Halima", lastName: "Bello", classId: "c_n2", parentIds: ["u_chioma"], pickupType: "school_bus", gender: "female", busRoute: "Ajah Route B", agreedMorningPickup: "06:30", agreedAfternoonDrop: "15:50" },
  { id: "s_daniel", firstName: "Daniel", lastName: "Okoro", classId: "c_sss1", parentIds: ["u_ada"], pickupType: "parent", gender: "male" },
];

const pickupPeople: PickupPerson[] = [
  {
    id: "pp_nneka",
    parentId: "u_ada",
    studentIds: ["s_chiamaka", "s_david"],
    name: "Nneka Okonkwo",
    phone: "+234 803 991 2200",
    relationship: "Aunt",
    status: "approved",
    createdAt: "2026-08-04T09:00:00.000Z",
  },
  {
    id: "pp_kunle",
    parentId: "u_chioma",
    studentIds: ["s_kamsi"],
    name: "Kunle Adebayo",
    phone: "+234 809 444 1188",
    relationship: "Family driver",
    status: "pending",
    createdAt: "2026-08-15T14:20:00.000Z",
  },
  {
    id: "pp_mary",
    parentId: "u_ibrahim",
    studentIds: ["s_emeka"],
    name: "Mary Johnson",
    phone: "+234 701 223 8890",
    relationship: "Nanny",
    status: "approved",
    createdAt: "2026-07-22T11:00:00.000Z",
  },
];

const weekdays = ["2026-08-10", "2026-08-11", "2026-08-12", "2026-08-13", "2026-08-14"];

function attendanceFor(studentId: string, absences: string[] = []): AttendanceRecord[] {
  return weekdays.map((date) => {
    const absent = absences.includes(date);
    const method = students.find((s) => s.id === studentId)?.pickupType ?? "parent";
    return {
      id: `att_${studentId}_${date}`,
      studentId,
      date,
      method,
      status: absent ? "absent" : "picked_up",
      dropoffAt: absent ? undefined : `${date}T07:${40 + (studentId.length % 12)}:00.000Z`,
      pickupAt: absent ? undefined : `${date}T14:${10 + (studentId.length % 20)}:00.000Z`,
      dropoffVerifiedBy: absent ? undefined : method === "school_bus" ? "u_aisha" : "u_tunde",
      pickupVerifiedBy: absent ? undefined : method === "school_bus" ? "u_aisha" : "u_tunde",
    };
  });
}

const attendance: AttendanceRecord[] = students.flatMap((s) => {
  if (s.id === "s_david") return attendanceFor(s.id, ["2026-08-12"]);
  if (s.id === "s_emeka") return attendanceFor(s.id, ["2026-08-14"]);
  return attendanceFor(s.id);
});

const incidents: Incident[] = [
  {
    id: "inc_1",
    studentId: "s_chiamaka",
    classId: "c_p3",
    teacherId: "u_folake",
    createdById: "u_ada",
    createdByRole: "parent",
    description:
      "Chiamaka came home with a bruised knee on Wednesday. She said she fell during break. Please confirm what happened and whether first aid was given.",
    status: "under_resolution",
    teacherResponse:
      "She tripped near the play area. First aid was applied immediately and she returned to class after 10 minutes. I have asked the sports coordinator to review the wet patch.",
    createdAt: "2026-08-12T16:40:00.000Z",
    updatedAt: "2026-08-13T09:15:00.000Z",
  },
  {
    id: "inc_2",
    studentId: "s_fatima",
    classId: "c_jss2",
    teacherId: "u_chinedu",
    createdById: "u_ibrahim",
    createdByRole: "parent",
    description:
      "The school bus arrived 25 minutes late on Thursday morning. Fatima missed the first period. Please advise on the delay and the staff on duty.",
    status: "open",
    createdAt: "2026-08-13T18:02:00.000Z",
    updatedAt: "2026-08-13T18:02:00.000Z",
  },
  {
    id: "inc_3",
    studentId: "s_kamsi",
    classId: "c_p3",
    teacherId: "u_folake",
    createdById: "u_folake",
    createdByRole: "teacher",
    description:
      "An unfamiliar adult attempted to collect Kamsi at the gate without a verification code. Gate admin stopped the release. Escalating for parent confirmation.",
    status: "resolved",
    teacherResponse: "Child was kept in class until Mrs. Nwankwo arrived with a valid code.",
    superAdminResponse:
      "Correct protocol followed. Gate staff commended. Parent reminded to keep designated pickup list current.",
    parentResponse: "Thank you. That person was not authorised. I have updated our delegates.",
    createdAt: "2026-08-07T13:50:00.000Z",
    updatedAt: "2026-08-08T10:05:00.000Z",
  },
];

const messages: Message[] = [
  {
    id: "m1",
    fromId: "u_folake",
    toId: "u_ada",
    body: "Good morning Mrs. Okonkwo. David was not marked present by 10:00 AM yesterday. Please confirm if he is staying home.",
    createdAt: "2026-08-12T10:08:00.000Z",
    read: true,
    relatedStudentId: "s_david",
    alertType: "late_dropoff",
  },
  {
    id: "m2",
    fromId: "u_ada",
    toId: "u_folake",
    body: "Thank you. David had a dental appointment. He will be in school tomorrow.",
    createdAt: "2026-08-12T10:21:00.000Z",
    read: true,
    relatedStudentId: "s_david",
  },
  {
    id: "m3",
    fromId: "u_ibrahim",
    toId: "u_ngozi",
    body: "Please confirm the bus marshal on Lekki Route A this morning. The usual staff was not on the bus and no prior notice was sent.",
    createdAt: "2026-08-14T07:12:00.000Z",
    read: false,
    relatedStudentId: "s_fatima",
    alertType: "unfamiliar_staff",
  },
  {
    id: "m4",
    fromId: "u_tunde",
    toId: "u_chioma",
    body: "An unverified adult asked for Kamsi at the gate. We did not release him. Please generate a code or come in person.",
    createdAt: "2026-08-07T13:44:00.000Z",
    read: true,
    relatedStudentId: "s_kamsi",
    alertType: "unverified_pickup",
  },
  {
    id: "m5",
    fromId: "u_aisha",
    toId: "u_ibrahim",
    body: "Yusuf and Fatima were dropped at the agreed Ajah/Lekki stop at 15:42. Please confirm they were received.",
    createdAt: "2026-08-14T14:45:00.000Z",
    read: false,
    relatedStudentId: "s_yusuf",
  },
];

const activities: DailyActivity[] = [
  { id: "a1", studentId: "s_chiamaka", teacherId: "u_folake", date: "2026-08-14", title: "Literacy & science", notes: "Excellent participation in the water cycle lesson. Finished her reading log.", mood: "great" },
  { id: "a2", studentId: "s_yusuf", teacherId: "u_folake", date: "2026-08-14", title: "Numeracy", notes: "Needed extra help with fractions. Settled well after break.", mood: "okay" },
  { id: "a3", studentId: "s_david", teacherId: "u_amina", date: "2026-08-14", title: "Play & phonics", notes: "Shared toys kindly. Practised letter D sounds.", mood: "good" },
  { id: "a4", studentId: "s_fatima", teacherId: "u_chinedu", date: "2026-08-14", title: "Basic science", notes: "Submitted her lab sketch. Reminded to bring the signed excursion form.", mood: "good" },
  { id: "a5", studentId: "s_kamsi", teacherId: "u_folake", date: "2026-08-13", title: "Creative arts", notes: "Led his group’s poster. Very focused today.", mood: "great" },
];

const updates: SchoolUpdate[] = [
  {
    id: "up1",
    audience: "parents",
    title: "Early close on Friday 21 August",
    body: "School will close at 12:30 PM for staff training. Please generate pick-up codes before noon. Bus routes will run 90 minutes early.",
    createdAt: "2026-08-15T08:00:00.000Z",
    authorId: "u_ngozi",
  },
  {
    id: "up2",
    audience: "parents",
    title: "Inter-house sports — 4 September",
    body: "Parents are welcome from 8:00 AM. Only approved delegates with a valid pick-up code may collect children after the event.",
    createdAt: "2026-08-10T12:00:00.000Z",
    authorId: "u_ngozi",
  },
  {
    id: "up3",
    audience: "teachers",
    title: "Attendance lock time",
    body: "From next week, unverified drop-offs after 10:00 AM should trigger a parent message. Use the Late drop-off alert on your dashboard.",
    createdAt: "2026-08-11T07:30:00.000Z",
    authorId: "u_ngozi",
  },
  {
    id: "up4",
    audience: "teachers",
    title: "Substitute coverage this week",
    body: "Mrs. Adeyemi may be in a workshop on Tuesday. Please keep substitute lists current so coverage is one tap.",
    createdAt: "2026-08-14T16:00:00.000Z",
    authorId: "u_ngozi",
  },
];

const reviews: Review[] = [
  { id: "r1", parentId: "u_ada", target: "teacher", teacherId: "u_folake", rating: 5, comment: "Mrs. Adeyemi is prompt with activity notes and careful with pick-up.", createdAt: "2026-08-09T19:00:00.000Z" },
  { id: "r2", parentId: "u_ibrahim", target: "school", rating: 4, comment: "Gate codes give us peace of mind. Bus timing still needs to be tighter.", createdAt: "2026-08-13T20:10:00.000Z" },
  { id: "r3", parentId: "u_chioma", target: "school", rating: 5, comment: "The unverified pick-up stop last week was handled exactly as promised.", createdAt: "2026-08-08T18:40:00.000Z" },
];

export function createSeedState(): AppState {
  const today = todayISO();
  return {
    version: 1,
    schoolName: "Greenfield Academy",
    schoolLocation: "Lekki, Lagos",
    users,
    classes,
    students,
    pickupPeople,
    codes: [],
    attendance,
    incidents,
    messages,
    activities,
    updates,
    reviews,
    notifications: [
      {
        id: "n1",
        userId: "u_ada",
        title: "Daily report posted",
        body: "Mrs. Adeyemi posted Chiamaka’s activity for Friday.",
        read: false,
        createdAt: `${today}T16:05:00.000Z`,
        href: "/parent/activities",
      },
      {
        id: "n2",
        userId: "u_tunde",
        title: "Delegate awaiting approval",
        body: "Kunle Adebayo was submitted as a designated pick-up for Kamsi Nwankwo.",
        read: false,
        createdAt: "2026-08-15T14:21:00.000Z",
        href: "/admin/delegates",
      },
      {
        id: "n3",
        userId: "u_ngozi",
        title: "Incident escalated",
        body: "Open incident: school bus delay for Fatima Musa.",
        read: false,
        createdAt: "2026-08-13T18:03:00.000Z",
        href: "/super-admin/incidents",
      },
    ],
    currentUserId: null,
    pendingAuth: null,
  };
}

export const DEMO_ACCOUNTS = [
  { role: "parent" as const, email: "ada@greenfield.school", name: "Adaeze Okonkwo", blurb: "Generate drop-off & pick-up codes" },
  { role: "teacher" as const, email: "folake@greenfield.school", name: "Folake Adeyemi", blurb: "Class attendance & daily reports" },
  { role: "admin" as const, email: "tunde@greenfield.school", name: "Tunde Bakare", blurb: "Verify codes at the school gate" },
  { role: "super_admin" as const, email: "ngozi@greenfield.school", name: "Dr. Ngozi Nwosu", blurb: "School-wide reports & incidents" },
];
