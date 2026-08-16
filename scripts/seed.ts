import { config } from "dotenv";

config({ path: ".env.local" });
config();

async function main() {
  const { seedDatabase } = await import("../lib/server/school");
  const result = await seedDatabase(true);
  console.log("MongoDB seed complete", result);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
