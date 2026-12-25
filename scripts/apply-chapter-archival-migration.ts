import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Applying non-destructive schema update to 'chapters' table in PostgreSQL...");
  await prisma.$executeRawUnsafe(`
    ALTER TABLE "chapters" ADD COLUMN IF NOT EXISTS "is_archived" BOOLEAN NOT NULL DEFAULT false;
  `);
  console.log("✅ Column 'is_archived' added or verified.");

  await prisma.$executeRawUnsafe(`
    CREATE INDEX IF NOT EXISTS "idx_chapters_subject_id_is_archived" ON "chapters"("subject_id", "is_archived");
  `);
  console.log("✅ Index 'idx_chapters_subject_id_is_archived' created or verified.");

  const sample = await prisma.$queryRaw<Array<{ count: bigint }>>`
    SELECT COUNT(*) as count FROM "chapters" WHERE "is_archived" = false;
  `;
  console.log(`✅ Verified: ${sample[0].count} chapters currently have is_archived = false.`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
    process.exit(0);
  })
  .catch(async (e) => {
    console.error("Migration failed:", e);
    await prisma.$disconnect();
    process.exit(1);
  });

