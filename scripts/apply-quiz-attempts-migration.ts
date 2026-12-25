import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Applying non-destructive 'quiz_attempts' table creation in PostgreSQL...");

  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "quiz_attempts" (
        "id" UUID NOT NULL DEFAULT gen_random_uuid(),
        "profile_id" UUID NOT NULL,
        "lesson_id" UUID NOT NULL,
        "score" INTEGER NOT NULL,
        "total_questions" INTEGER NOT NULL,
        "answers" JSONB NOT NULL DEFAULT '[]',
        "submitted_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

        CONSTRAINT "quiz_attempts_pkey" PRIMARY KEY ("id")
    );
  `);
  console.log("✅ Table 'quiz_attempts' created or verified.");

  await prisma.$executeRawUnsafe(`
    CREATE INDEX IF NOT EXISTS "idx_quiz_attempts_profile_lesson" ON "quiz_attempts"("profile_id", "lesson_id");
  `);
  console.log("✅ Index 'idx_quiz_attempts_profile_lesson' created or verified.");

  await prisma.$executeRawUnsafe(`
    CREATE INDEX IF NOT EXISTS "idx_quiz_attempts_profile_submitted" ON "quiz_attempts"("profile_id", "submitted_at");
  `);
  console.log("✅ Index 'idx_quiz_attempts_profile_submitted' created or verified.");

  await prisma.$executeRawUnsafe(`
    DO $$
    BEGIN
        IF NOT EXISTS (
            SELECT 1 FROM pg_constraint WHERE conname = 'quiz_attempts_profile_id_fkey'
        ) THEN
            ALTER TABLE "quiz_attempts" ADD CONSTRAINT "quiz_attempts_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
        END IF;
    END $$;
  `);

  await prisma.$executeRawUnsafe(`
    DO $$
    BEGIN
        IF NOT EXISTS (
            SELECT 1 FROM pg_constraint WHERE conname = 'quiz_attempts_lesson_id_fkey'
        ) THEN
            ALTER TABLE "quiz_attempts" ADD CONSTRAINT "quiz_attempts_lesson_id_fkey" FOREIGN KEY ("lesson_id") REFERENCES "lessons"("id") ON DELETE CASCADE ON UPDATE CASCADE;
        END IF;
    END $$;
  `);
  console.log("✅ Foreign keys created or verified.");

  const count = await prisma.$queryRaw<Array<{ count: bigint }>>`
    SELECT COUNT(*) as count FROM "quiz_attempts";
  `;
  console.log(`✅ Table verified: ${count[0].count} quiz attempts currently exist.`);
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

