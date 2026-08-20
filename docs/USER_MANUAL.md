# SchoolShield User Manual

**School security and attendance for nursery, primary, and secondary schools**

SchoolShield records proof of every drop-off and pick-up. A parent generates a short-lived code. Gate or bus staff confirm it. The class register updates automatically.

This manual is for parents, teachers, school/bus admins, and the school super admin. An IT appendix at the end covers setup and deployment.

---

## 1. What the app does

- Proves who dropped off or collected a child (parent, approved delegate, or school bus)
- Marks attendance when a drop-off code is verified
- Marks pick-up when a collection code is verified
- Lets teachers post daily activity notes
- Tracks incidents (Open → Under resolution → Resolved)
- Carries in-app messages and school notices
- Lets a class teacher assign a substitute

Demo school in this build: **Greenfield Academy, Lekki, Lagos**.

---

## 2. Who uses SchoolShield

| Desk | Who | Main job |
| --- | --- | --- |
| Parent | Guardian | Generate drop-off and pick-up codes, manage children and delegates |
| Teacher | Class teacher or substitute | See the live register, post daily notes, file or answer incidents |
| School / Bus Admin | Gate marshal or bus marshal | Enter the parent’s code, approve delegate photos |
| Super Admin | Head / school manager | School-wide attendance, incidents, notices, people |

Each person only sees their own desk after sign-in.

---

## 3. Sign in

1. Open the SchoolShield website (or `http://localhost:3000` on a school computer).
2. Choose **Sign in**, or tap a demo desk on the home page.
3. Enter email and password.
4. On the next screen, enter the **6-digit OTP**.

You are not fully signed in until the OTP is accepted. Then you land on your desk.

### Sign-in OTP (important)

The OTP is **not emailed** and **not sent by SMS** in this version.

After a correct password, a 6-digit code is created and **shown on the OTP screen** as a simulated SMS. Type that code, tap **Fill demo OTP**, or use the demo master code `000000`.

A real SMS/email provider can be added later. The two-step login (password, then OTP) is already in place.

### Sign up

New users:

1. **Create account** → choose role (parent, teacher, school/bus admin, or super admin).
2. Enter name, email, phone, and password.
3. Complete the OTP step (same on-screen code).
4. Finish profile (username; parents can attach an ID file name; teachers pick a class or mark themselves as a substitute).

---

## 4. Demo accounts (Greenfield Academy)

Use these to train staff. Password for every account: **`SchoolShield1`**. OTP: **`000000`**.

| Role | Name | Email |
| --- | --- | --- |
| Parent | Adaeze Okonkwo | `ada@greenfield.school` |
| Parent | Ibrahim Musa | `ibrahim@greenfield.school` |
| Parent | Chioma Nwankwo | `chioma@greenfield.school` |
| Teacher (Primary 3) | Folake Adeyemi | `folake@greenfield.school` |
| Teacher (JSS 2) | Chinedu Eze | `chinedu@greenfield.school` |
| Teacher (Nursery 2) | Amina Yusuf | `amina@greenfield.school` |
| Teacher (SSS 1) | Samuel Okoro | `samuel@greenfield.school` |
| Substitute teacher | Blessing Okoro | `blessing@greenfield.school` |
| Gate admin | Tunde Bakare | `tunde@greenfield.school` |
| Bus admin | Aisha Bello | `aisha@greenfield.school` |
| Super admin | Dr. Ngozi Nwosu | `ngozi@greenfield.school` |

---

## 5. Training walkthrough (two devices)

This is the core proof flow. Use two browsers, or a phone and a computer, both on the same live site.

1. Sign in as **Adaeze** (`ada@greenfield.school`).
2. On **Drop-off & pick-up**, choose **Chiamaka**, type **Drop-off**, tap **Generate drop-off code**.
3. Read the 6-digit code (valid for **15 minutes**).
4. Sign in as **Tunde** (`tunde@greenfield.school`) on the other device.
5. On **Verify codes**, type the parent’s code and confirm.
6. Sign in as **Folake** (`folake@greenfield.school`). Chiamaka should show as present.
7. Sign in as **Ngozi** to see the same record on school-wide attendance.

---

## 6. Parent desk

After sign-in you are at `/parent`.

### Overview

Shows your children and today’s status (not in yet / present / picked up). Generate a live code from this page or from **Drop-off & pick-up**.

### Drop-off & pick-up codes

1. Select the child.
2. Choose **Drop-off** (morning) or **Pick-up** (afternoon).
3. For pick-up by someone else, choose an **approved** delegate, or leave “I am collecting myself”.
4. Tap generate. Show the code only to gate or bus staff.
5. Copy or share the code if needed.

Rules:

- One active code per child and type. A new code expires the old one.
- Codes expire after 15 minutes or after they are used once.
- A delegate cannot collect until school admin has **approved** their photo.

### Children

Add or view children mapped to your account. Set usual handover: parent, designated adult, or school bus (with route if needed).

### Delegates (designated pick-up)

1. Enter the adult’s name, phone, and relationship.
2. Select which children they may collect.
3. Upload a clear photo of that person.
4. Submit. Status stays **pending** until gate/school admin approves.

Do not send an unapproved person to the gate with a code. Staff will refuse the handover.

### Attendance

History of verified drop-offs and pick-ups. **Present** means a verified drop-off. **Picked up** means a verified collection.

### Daily reports

Activity notes posted by the class teacher (mood and a short description).

### Incidents & feedback

File a report: student, description. Status: **Open**, **Under resolution**, **Resolved**.

You can add a parent response. Teacher and super admin responses appear on the same record.

### Messages

Thread with your child’s teacher, gate/bus admin, or super admin.

Quick actions:

- **Report bus delay** (if the child uses the school bus) — messages super admin.
- Alert types: bus not on time, unfamiliar bus staff.

### School updates

Notices the super admin posted for parents (early close, sports day, and similar).

### Ratings

Rate the school or a class teacher (1–5 stars and a comment). Super admin can see these.

---

## 7. Teacher desk

Sign in and you are at `/teacher`.

### Class overview

Register for your class (and any class you are covering as substitute). Counts: on roll, verified in today, not in.

Buttons:

- **Send 10 AM drop-off alerts** — messages parents of children not verified after 10:00.
- **Send late pick-up alerts** — messages parents of children not collected after close.

You do **not** tick attendance by hand. Gate/bus verification writes the register.

### Attendance

Grid of in / out / absent across recent school days.

### Daily activities

Post a note per child: title, mood (Great / Good / Okay / Needs support), and comments. Parents see it under Daily reports.

### Incidents

File a new incident or answer a parent’s report. You can change status and write the teacher response.

### Substitute

If you will be away, pick a colleague from the substitute list (for example Blessing Okoro). They receive a notification and can open your class. Clear the substitute when you return.

### Messages

Parents of your class, admins, and super admin. Use late drop-off / late pick-up alert types when needed.

### School updates

Teacher-only (and all-staff) notices from super admin.

---

## 8. School / Bus Admin desk (gate portal)

Sign in as Tunde (gate) or Aisha (bus). You are at `/admin`.

### Verify codes

This is the main gate screen.

1. Ask the parent or marshal for the 6-digit code on their phone.
2. Type it on the keypad (or enter all 6 digits to preview first).
3. Confirm the child name, drop-off vs pick-up, and parent.
4. If a delegate is collecting, check the photo, name, relationship, and phone.
5. Confirm. Attendance updates at once.

If the code is wrong, expired, already used, or the delegate is not approved, the child is **not** released.

### Delegates

Approve or reject designated pick-up photo submissions. Approve only when the photo matches the named adult.

### Gate log

List of successful verifications (who, when, which admin). Use **Alert [parent]** if an unknown adult tries to collect a child without a valid code.

### Messages

Parents, teachers, and super admin. Use the **unfamiliar / unverified pick-up** alert when needed.

---

## 9. Super Admin desk (school portal)

Sign in as Dr. Ngozi Nwosu. You are at `/super-admin`.

### Command centre

School-wide snapshot: attendance rate, open incidents, pending delegates, bus riders. Class attendance bars. List of incidents that still need action.

**Reset demo data** wipes the database back to the Greenfield sample. Use this only on a training/demo school, never on live records you need to keep.

### Attendance reports

Every student, class, usual handover type, and recent daily status.

### Incidents

All school incidents. Add the super-admin response and move status to Under resolution or Resolved.

### People

Directory of parents, teachers, admins, and classes.

### School updates

Two boards:

- **Parents information** — what guardians see
- **Teachers information** — what staff see

You can post to parents, teachers, or both.

### Reviews

Parent ratings of the school and of teachers.

---

## 10. In-app messages and alerts

| From | Typical use |
| --- | --- |
| Teacher → parent | Child not dropped off after 10:00 AM; child not picked up after close |
| Parent → super admin | School bus late; unfamiliar person on the bus |
| Gate/bus admin → parent | Unverified adult at the gate; child not released |

The bell icon (top right) lists notifications. Unread items are marked New. Open one to go to the related screen.

---

## 11. Incident statuses

| Status | Meaning |
| --- | --- |
| Open | Newly filed; waiting for the school |
| Under resolution | Staff are handling it |
| Resolved | Closed; responses are on the record |

Everyone linked to the child (parent, teacher, super admin) can see the same card.

---

## 12. Student handover types

1. **Parent** — parent generates the code and presents it at the gate.
2. **Delegate** — approved adult with photo; parent still generates the code and selects that delegate.
3. **School bus** — bus admin verifies the code (or the parent’s authorisation) for morning pick-up / afternoon drop.

---

## 13. Frequently asked questions

**The OTP did not arrive in my email.**  
It is not sent by email. Use the code on the OTP screen, or `000000` in the demo.

**The gate says the code is invalid.**  
Generate a new code. Old codes expire after 15 minutes or after one successful use.

**Attendance is empty for today.**  
No verified drop-off has been recorded yet. The teacher does not mark the register manually.

**I am a substitute and cannot see a class.**  
The main teacher must assign you under **Substitute**. Sign in as Blessing after Folake assigns her to Primary 3 to test this.

**Google / Facebook buttons.**  
They follow the same demo login as email in this version. They do not connect to a live Google or Facebook account yet.

**Can two people use the app at once?**  
Yes. All desks share MongoDB. A code generated by a parent is visible to the gate admin on another phone.

---

## 14. IT appendix — install, MongoDB, Vercel

### Run locally

```bash
npm install
cp .env.example .env.local
# set MONGODB_URI, MONGODB_DB, SESSION_SECRET
npm run dev
```

Open http://localhost:3000

### Environment variables

| Name | Purpose |
| --- | --- |
| `MONGODB_URI` | Atlas or local Mongo connection string (include `/schoolshield` in the path) |
| `MONGODB_DB` | Database name, usually `schoolshield` |
| `SESSION_SECRET` | Random string used to sign login cookies |

Demo users are created automatically the first time the app connects to an empty database. To wipe and reload the sample school:

```bash
npm run seed
```

### Deploy on Vercel

1. Import the GitHub repo.
2. Framework: Next.js.
3. Add the three environment variables above for Production (and Preview if you use it).
4. Deploy.

Do not put the Mongo password in the GitHub repository. Keep it in Vercel and in `.env.local` only.

### What is stored in MongoDB

`users`, `classes`, `students`, `pickupPeople`, `codes`, `attendance`, `incidents`, `messages`, `activities`, `updates`, `reviews`, `notifications`, `pendingAuth`, `meta`.

Passwords are stored hashed (bcrypt).

### Known limits of this version

- OTP is on-screen only (no Termii / Twilio / email yet)
- Push notifications are in-app only (no FCM / OneSignal yet)
- Social login buttons are demo-only
- Face/fingerprint match from the original spec is not implemented

---

## 15. Quick role cheat sheet

| I am… | I sign in as… | I open… | I do this first |
| --- | --- | --- | --- |
| Parent at the gate | Adaeze | Drop-off & pick-up | Generate a code and show it |
| Gate marshal | Tunde | Verify codes | Type the code and confirm |
| Bus marshal | Aisha | Verify codes | Same, for bus riders |
| Class teacher | Folake | Class overview | Check who is in; post notes |
| Head of school | Ngozi | Command centre | Review attendance and open incidents |

For help with a live school deployment, the super admin should keep this manual with the Vercel and Atlas logins in a secure place, not in a shared classroom folder.
