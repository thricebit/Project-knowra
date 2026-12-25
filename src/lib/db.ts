import { PrismaClient } from "@prisma/client";

/**
 * Global singleton pattern for PrismaClient in Next.js.
 * Prevents instantiating multiple client instances during development fast-refresh / HMR,
 * which would quickly exhaust Supabase connection limits.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient(): PrismaClient {
  const dbUrl = process.env.DATABASE_URL;
  if (dbUrl && dbUrl.includes(":6543") && !dbUrl.includes("pgbouncer=true")) {
    const separator = dbUrl.includes("?") ? "&" : "?";
    return new PrismaClient({
      datasources: {
        db: {
          url: `${dbUrl}${separator}pgbouncer=true`,
        },
      },
      log:
        process.env.NODE_ENV === "development"
          ? ["query", "error", "warn"]
          : ["error"],
    });
  }

  return new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
