# SchoolShield

Proof-oriented drop-off and pick-up verification, automated attendance, and incident reporting for Nigerian nursery, primary, and secondary schools.

Next.js app with **MongoDB** (Atlas or local) as the database. Deploy on **Vercel**.

**[User manual (PDF)](docs/SchoolShield-User-Manual.pdf)** · **[Markdown](docs/USER_MANUAL.md)** — how parents, teachers, gate/bus admins, and the super admin use SchoolShield, plus an IT appendix for MongoDB and Vercel.

## Demo desks

Password for all accounts: `SchoolShield1`  
OTP (or the simulated SMS on screen): `000000`

| Role | Email | What to try |
| --- | --- | --- |
| Parent | `ada@greenfield.school` | Generate a drop-off/pick-up code |
| Teacher | `folake@greenfield.school` | Watch the register, post a daily note |
| School / bus admin | `tunde@greenfield.school` | Enter the parent’s code at the gate |
| Super admin | `ngozi@greenfield.school` | Attendance reports and incident queue |

Suggested walkthrough (two browsers share the same MongoDB):

1. As **Adaeze**, generate a drop-off code for Chiamaka.
2. As **Tunde**, type that code on Verify codes.
3. As **Folake**, Chiamaka should now be present.
4. Super admin sees the same proof on the school-wide register.

## MongoDB

Copy the env file and set a connection string:

```bash
cp .env.example .env.local
```

### Option A — MongoDB Atlas (use this for Vercel)

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Network Access: allow `0.0.0.0/0` (or Vercel’s IPs).
3. Database Access: create a user.
4. Connect → Drivers → copy the URI into `.env.local`:

```
MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster.mongodb.net/schoolshield?retryWrites=true&w=majority
MONGODB_DB=schoolshield
SESSION_SECRET=a-long-random-string
```

Demo users, classes, and attendance are **seeded automatically** the first time the app connects. To reset:

```bash
npm run seed
```

### Option B — local MongoDB with Docker

```bash
docker compose up -d
cp .env.example .env.local
npm run seed
npm run dev
```

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy on Vercel

1. Push this folder to GitHub.
2. Import the repo at [vercel.com/new](https://vercel.com/new).
3. Framework preset: **Next.js**.
4. Add environment variables: `MONGODB_URI`, `MONGODB_DB`, `SESSION_SECRET`.
5. Deploy.

The first request after deploy seeds Greenfield Academy into your cluster.

## What’s stored in MongoDB

Collections: `users`, `classes`, `students`, `pickupPeople`, `codes`, `attendance`, `incidents`, `messages`, `activities`, `updates`, `reviews`, `notifications`, `pendingAuth`, `meta`.

Passwords are hashed with bcrypt. Gate codes, attendance, and messages are written to MongoDB so parent and admin desks stay in sync.

SMS OTP is still simulated on screen (Termii/Twilio can replace that later).
