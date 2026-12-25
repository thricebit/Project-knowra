import { PrismaClient } from "@prisma/client";
// @ts-expect-error Node ESM requires explicit .ts extension under native type-stripping
import { seedSubjects, seedCurriculum } from "../prisma/seed.ts";

const prisma = new PrismaClient();

async function testArchivalAndIdempotency() {
  console.log("==================================================");
  console.log("KNOWRA — Phase G.3.2.2 Archival & Idempotency Audit");
  console.log("==================================================\n");

  // Step 1: Find a sample lesson and chapter to test
  const sampleSubject = await prisma.subject.findFirst({
    where: { name: "Programming Fundamentals" },
    include: {
      chapters: {
        where: { order: 1 },
        include: { lessons: { where: { order: 1 } } },
      },
    },
  });

  if (!sampleSubject || !sampleSubject.chapters[0] || !sampleSubject.chapters[0].lessons[0]) {
    throw new Error("Could not find sample subject/chapter/lesson for testing");
  }

  const sampleChapter = sampleSubject.chapters[0];
  const sampleLesson = sampleChapter.lessons[0];
  const originalChapterDesc = sampleChapter.description;

  console.log(`[Setup] Target test subject: "${sampleSubject.name}"`);
  console.log(`[Setup] Target test chapter: "${sampleChapter.title}"`);
  console.log(`[Setup] Target test lesson:  "${sampleLesson.title}" (ID: ${sampleLesson.id})`);

  // Step 2: Simulate administrator changes:
  // - Admin archives the lesson
  // - Admin edits the chapter description
  console.log("\n[Step 1] Simulating admin edits...");
  await prisma.lesson.update({
    where: { id: sampleLesson.id },
    data: { isArchived: true },
  });
  const customAdminDesc = "ADMIN-EDITED: Custom syllabus guidelines for fundamentals.";
  await prisma.chapter.update({
    where: { id: sampleChapter.id },
    data: { description: customAdminDesc },
  });
  console.log("   ✅ Marked lesson as isArchived: true");
  console.log("   ✅ Updated chapter description to custom admin text");

  // Step 3: Run seed execution #1
  console.log("\n[Step 2] Executing Seed Run #1...");
  const run1Subjects = await seedSubjects();
  const run1Curriculum = await seedCurriculum();

  console.log("\n[Step 2 Result]");
  console.log(`   - Subjects inserted: ${run1Subjects.insertedCount}, updated: ${run1Subjects.updatedCount}`);
  console.log(`   - Chapters created: ${run1Curriculum.chaptersCreated}, verified: ${run1Curriculum.chaptersVerified}`);
  console.log(`   - Lessons created: ${run1Curriculum.lessonsCreated}, verified: ${run1Curriculum.lessonsVerified}`);

  // Assertions for Run #1
  if (run1Subjects.insertedCount !== 0) throw new Error("Subjects were unexpectedly inserted in run 1");
  if (run1Curriculum.chaptersCreated !== 0) throw new Error("Chapters were unexpectedly created in run 1");
  if (run1Curriculum.lessonsCreated !== 0) throw new Error("Lessons were unexpectedly created in run 1");

  // Step 4: Verify Admin Changes Were Preserved
  console.log("\n[Step 3] Verifying admin edits were NOT overwritten by seed...");
  const checkedLesson = await prisma.lesson.findUnique({
    where: { id: sampleLesson.id },
  });
  const checkedChapter = await prisma.chapter.findUnique({
    where: { id: sampleChapter.id },
  });

  if (!checkedLesson?.isArchived) {
    throw new Error("❌ FAILURE: Seed unarchived the admin-archived lesson!");
  }
  console.log("   ✅ Lesson is STILL isArchived: true (Admin archival respected)");

  if (checkedChapter?.description !== customAdminDesc) {
    throw new Error("❌ FAILURE: Seed overwrote admin-edited chapter description!");
  }
  console.log("   ✅ Chapter description STILL has admin custom text (Admin content preserved)");

  // Step 5: Clean up test admin edits (restore to canonical)
  console.log("\n[Step 4] Restoring canonical data...");
  await prisma.lesson.update({
    where: { id: sampleLesson.id },
    data: { isArchived: false },
  });
  await prisma.chapter.update({
    where: { id: sampleChapter.id },
    data: { description: originalChapterDesc },
  });
  console.log("   ✅ Restored lesson isArchived: false and canonical description");

  // Step 6: Run seed execution #2 (idempotency verification)
  console.log("\n[Step 5] Executing Seed Run #2 (Canonical baseline verification)...");
  const run2Subjects = await seedSubjects();
  const run2Curriculum = await seedCurriculum();

  console.log("\n[Step 5 Result]");
  console.log(`   - Subjects inserted: ${run2Subjects.insertedCount}, updated: ${run2Subjects.updatedCount}`);
  console.log(`   - Chapters created: ${run2Curriculum.chaptersCreated}, verified: ${run2Curriculum.chaptersVerified}`);
  console.log(`   - Lessons created: ${run2Curriculum.lessonsCreated}, verified: ${run2Curriculum.lessonsVerified}`);

  if (run2Subjects.insertedCount !== 0) throw new Error("Subjects were unexpectedly inserted in run 2");
  if (run2Curriculum.chaptersCreated !== 0) throw new Error("Chapters were unexpectedly created in run 2");
  if (run2Curriculum.lessonsCreated !== 0) throw new Error("Lessons were unexpectedly created in run 2");

  // Step 7: Check no synthetic progress or activities were created
  console.log("\n[Step 6] Verifying zero synthetic student progress...");
  const lessonProgressCount = await prisma.lessonProgress.count();
  const enrollmentCount = await prisma.enrollment.count();
  const flashcardReviewCount = await prisma.flashcardReview.count();
  const userActivityCount = await prisma.userActivity.count();

  console.log(`   - LessonProgress records:  ${lessonProgressCount}`);
  console.log(`   - Enrollment records:      ${enrollmentCount}`);
  console.log(`   - FlashcardReview records: ${flashcardReviewCount}`);
  console.log(`   - UserActivity records:    ${userActivityCount}`);

  if (lessonProgressCount !== 0 || enrollmentCount !== 0 || flashcardReviewCount !== 0 || userActivityCount !== 0) {
    throw new Error("❌ FAILURE: Non-zero progress or activity records detected!");
  }

  console.log("\n🎉 ALL ARCHIVAL, IDEMPOTENCY, AND PURITY TESTS PASSED PERFECTLY!");
}

testArchivalAndIdempotency()
  .then(async () => {
    await prisma.$disconnect();
    process.exit(0);
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

