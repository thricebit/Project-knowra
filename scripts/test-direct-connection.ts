import { PrismaClient } from "@prisma/client";

/**
 * Direct Connection Verification Script
 * Validates DIRECT_URL (Port 5432) connectivity independently from the connection pooler.
 * Required for Prisma migrations and DDL operations.
 */
async function verifyDirectConnection() {
  const directUrl = process.env.DIRECT_URL;

  if (!directUrl) {
    console.error("DIRECT_URL environment variable is not defined.");
    process.exitCode = 1;
    return;
  }

  console.log("Connecting to direct PostgreSQL instance via DIRECT_URL...");

  const directPrisma = new PrismaClient({
    datasources: {
      db: {
        url: directUrl,
      },
    },
    log: ["error"],
  });

  try {
    const result = await directPrisma.$queryRaw`SELECT 1 as direct_connected`;
    console.log("Direct connection successful!");
    console.log("Result:", result);
  } catch (error: any) {
    console.error("Direct connection failed.");
    console.error("Error Code:", error?.code || "UNKNOWN");
    console.error("Error Message:", error?.message || error);
    process.exitCode = 1;
  } finally {
    await directPrisma.$disconnect();
  }
}

verifyDirectConnection();

