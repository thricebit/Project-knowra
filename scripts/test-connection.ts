import { prisma } from "../src/lib/db";

async function verifyConnection() {
  console.log("Connecting to database via Prisma Client...");
  try {
    const result = await prisma.$queryRaw`SELECT 1 as connected`;
    console.log("Connection successful!");
    console.log("Result:", result);
  } catch (error: any) {
    console.error("Connection failed.");
    console.error("Error Code:", error?.code || "UNKNOWN");
    console.error("Error Message:", error?.message || error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

verifyConnection();
