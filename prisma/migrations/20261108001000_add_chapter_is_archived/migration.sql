-- AlterTable
ALTER TABLE "chapters" ADD COLUMN IF NOT EXISTS "is_archived" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "idx_chapters_subject_id_is_archived" ON "chapters"("subject_id", "is_archived");

