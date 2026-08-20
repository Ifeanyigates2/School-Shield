import { config } from "dotenv";

config({ path: ".env.local" });
config();

async function main() {
  const { seedDatabase } = await import("../lib/server/school");
  const { closeMongo } = await import("../lib/mongo");
  const result = await seedDatabase(true);
  console.log("MongoDB seed complete", result);
  await closeMongo();
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
