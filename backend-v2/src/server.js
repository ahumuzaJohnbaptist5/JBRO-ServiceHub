require("dotenv").config();
const { randomBytes } = require("node:crypto");

if (!process.env.DATABASE_URL || !process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("Set DATABASE_URL and a JWT_SECRET of at least 32 characters in .env");
  process.exit(1);
}
const app = require("./app");
const prisma = require("./db");
const port = Number(process.env.PORT || 5001);

async function main() {
  await prisma.$connect();
  const server = app.listen(port, () => console.log(`JBRO ServiceHub v2 running on port ${port}`));
  async function shutdown() {
    server.close(async () => { await prisma.$disconnect(); process.exit(0); });
  }
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

main().catch((error) => {
  console.error("Unable to start backend:", error.message);
  process.exit(1);
});
