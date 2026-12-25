import { PrismaClient, Role } from "@prisma/client";
// @ts-expect-error Node ESM requires explicit extension under native execution
import * as adminActions from "../src/actions/admin.ts";

const {
  createChapterAction,
  updateChapterAction,
  reorderChaptersAction,
  archiveChapterAction,
  restoreChapterAction,
  createLessonAction,
  updateLessonAction,
  reorderLessonsAction,
  archiveLessonAction,
  restoreLessonAction,
} = adminActions;

const prisma = new PrismaClient();

async function runCurriculumTests() {
  console.log("==================================================");
  console.log("KNOWRA — Phase G.3.3 Dynamic Admin Curriculum Test");
  console.log("==================================================\n");

  let passed = 0;
  let failed = 0;

  function assert(condition: unknown, message: string) {
    if (Boolean(condition)) {
      console.log(`✅ PASSED: ${message}`);
      passed++;
    } else {
      console.error(`❌ FAILED: ${message}`);
      failed++;
    }
  }

  // Retrieve a real ADMIN profile and USER profile from the database
  const adminProfile = await prisma.profile.findFirst({
    where: { role: Role.ADMIN },
    select: { id: true, email: true },
  });
  const userProfile = await prisma.profile.findFirst({
    where: { role: Role.USER },
    select: { id: true, email: true },
  });

  if (!adminProfile) throw new Error("No ADMIN profile found in database!");
  if (!userProfile) throw new Error("No USER profile found in database!");

  console.log(`[Config] Admin test caller: ${adminProfile.email} (${adminProfile.id})`);
  console.log(`[Config] User test caller:  ${userProfile.email} (${userProfile.id})\n`);

  // Initial cleanup of any leftover test entities
  await prisma.lesson.deleteMany({
    where: { title: { startsWith: "TEST LESSON" } },
  });
  await prisma.chapter.deleteMany({
    where: { title: { startsWith: "TEST CHAPTER" } },
  });

  // Target subject for testing
  const subject = await prisma.subject.findFirst({
    where: { name: "Programming Fundamentals", isArchived: false },
    include: { chapters: { orderBy: { order: "asc" } } },
  });
  if (!subject) throw new Error("Subject 'Programming Fundamentals' not found!");

  // Dependency injection contexts for test suites
  const unauthDeps = {
    getCaller: async () => null,
  };
  const userDeps = {
    getCaller: async () => ({ id: userProfile.id }),
  };
  const adminDeps = {
    getCaller: async () => ({ id: adminProfile.id }),
  };

  // ----------------------------------------------------------------------------
  // SECTION 1: Unauthenticated & USER Authorization Rejection Tests
  // ----------------------------------------------------------------------------
  console.log("--- 1. Authorization Rejection Tests ---");

  // A. Unauthenticated caller via dependency injection
  const unauthRes = await createChapterAction(
    {
      subjectId: subject.id,
      title: "Unauthorized Chapter",
    },
    unauthDeps
  );
  assert(
    !unauthRes.success && (unauthRes.error?.includes("Unauthorized") || unauthRes.error?.includes("verification failed")),
    "Unauthenticated createChapterAction is rejected with 401 Unauthorized"
  );

  const unauthLessonRes = await createLessonAction(
    {
      chapterId: subject.chapters[0].id,
      title: "Unauthorized Lesson",
      durationMinutes: 15,
    },
    unauthDeps
  );
  assert(
    !unauthLessonRes.success && (unauthLessonRes.error?.includes("Unauthorized") || unauthLessonRes.error?.includes("verification failed")),
    "Unauthenticated createLessonAction is rejected with 401 Unauthorized"
  );

  // B. USER role caller (non-admin)
  const userChapterRes = await createChapterAction(
    {
      subjectId: subject.id,
      title: "Student Created Chapter",
    },
    userDeps
  );
  assert(
    !userChapterRes.success && userChapterRes.error?.includes("Forbidden"),
    "USER role caller is rejected with 403 Forbidden on createChapterAction"
  );

  const userArchiveRes = await archiveChapterAction(
    {
      chapterId: subject.chapters[0].id,
    },
    userDeps
  );
  assert(
    !userArchiveRes.success && userArchiveRes.error?.includes("Forbidden"),
    "USER role caller is rejected with 403 Forbidden on archiveChapterAction"
  );

  const userLessonRes = await createLessonAction(
    {
      chapterId: subject.chapters[0].id,
      title: "Student Lesson",
      durationMinutes: 20,
    },
    userDeps
  );
  assert(
    !userLessonRes.success && userLessonRes.error?.includes("Forbidden"),
    "USER role caller is rejected with 403 Forbidden on createLessonAction"
  );

  // ----------------------------------------------------------------------------
  // SECTION 2: Chapter Management under ADMIN Role
  // ----------------------------------------------------------------------------
  console.log("\n--- 2. ADMIN Chapter Management Tests ---");

  // A. Create new chapter
  const testChapterTitle = "TEST CHAPTER: Advanced Debugging & Profiling";
  const createChapRes = await createChapterAction(
    {
      subjectId: subject.id,
      title: testChapterTitle,
      description: "Temporary chapter for testing admin curriculum CRUD.",
    },
    adminDeps
  );
  assert(createChapRes.success, "ADMIN successfully creates new chapter");
  const createdChapterId = createChapRes.data?.chapterId;

  // B. Duplicate chapter title rejection (case-insensitive)
  const dupChapRes = await createChapterAction(
    {
      subjectId: subject.id,
      title: testChapterTitle.toLowerCase(),
    },
    adminDeps
  );
  assert(
    !dupChapRes.success && dupChapRes.error?.includes("already exists"),
    "Case-insensitive duplicate chapter title in same subject is rejected"
  );

  // C. Update chapter title and description
  const updatedChapterTitle = "TEST CHAPTER: Advanced Profiling & Instrumentation";
  const updatedChapterDesc = "Updated description for test chapter.";
  const updateChapRes = await updateChapterAction(
    {
      chapterId: createdChapterId!,
      title: updatedChapterTitle,
      description: updatedChapterDesc,
    },
    adminDeps
  );
  assert(updateChapRes.success, "ADMIN successfully updates chapter title and description");

  const verifyUpdatedChap = await prisma.chapter.findUnique({
    where: { id: createdChapterId },
  });
  assert(
    verifyUpdatedChap?.title === updatedChapterTitle &&
      verifyUpdatedChap?.description === updatedChapterDesc,
    "Updated chapter fields verified in PostgreSQL"
  );

  // D. Reorder chapters
  const allChapterIds = subject.chapters.map((c: { id: string }) => c.id).concat(createdChapterId!);
  const reorderedChapterIds = [createdChapterId!, ...subject.chapters.map((c: { id: string }) => c.id)];
  const reorderChapRes = await reorderChaptersAction(
    {
      subjectId: subject.id,
      orderedChapterIds: reorderedChapterIds,
    },
    adminDeps
  );
  assert(reorderChapRes.success, "ADMIN successfully reorders chapters in transaction");
  await reorderChaptersAction(
    {
      subjectId: subject.id,
      orderedChapterIds: allChapterIds,
    },
    adminDeps
  );

  // ----------------------------------------------------------------------------
  // SECTION 3: Lesson Management under ADMIN Role
  // ----------------------------------------------------------------------------
  console.log("\n--- 3. ADMIN Lesson Management Tests ---");

  // A. Create lesson #1
  const testLesson1Title = "TEST LESSON: Profiling CPU Bottlenecks";
  const createLes1Res = await createLessonAction(
    {
      chapterId: createdChapterId!,
      title: testLesson1Title,
      durationMinutes: 30,
      isLocked: false,
    },
    adminDeps
  );
  assert(createLes1Res.success, "ADMIN successfully creates lesson #1");
  const createdLesson1Id = createLes1Res.data?.lessonId;

  // B. Create lesson #2
  const testLesson2Title = "TEST LESSON: Memory Profiling and Leaks";
  const createLes2Res = await createLessonAction(
    {
      chapterId: createdChapterId!,
      title: testLesson2Title,
      durationMinutes: 45,
      isLocked: true,
    },
    adminDeps
  );
  assert(createLes2Res.success, "ADMIN successfully creates lesson #2 (locked)");
  const createdLesson2Id = createLes2Res.data?.lessonId;

  // C. Duplicate lesson title rejection within same chapter
  const dupLesRes = await createLessonAction(
    {
      chapterId: createdChapterId!,
      title: testLesson1Title.toUpperCase(),
      durationMinutes: 20,
    },
    adminDeps
  );
  assert(
    !dupLesRes.success && dupLesRes.error?.includes("already exists"),
    "Case-insensitive duplicate lesson title in same chapter is rejected"
  );

  // D. Invalid duration rejection
  const invalidDurationRes = await createLessonAction(
    {
      chapterId: createdChapterId!,
      title: "TEST LESSON: Negative Time",
      durationMinutes: 0,
    },
    adminDeps
  );
  assert(
    !invalidDurationRes.success,
    "Invalid duration (<= 0) is correctly rejected"
  );

  // E. Update lesson
  const updateLesRes = await updateLessonAction(
    {
      lessonId: createdLesson1Id!,
      title: "TEST LESSON: Profiling CPU Bottlenecks with Flamegraphs",
      durationMinutes: 35,
      isLocked: false,
    },
    adminDeps
  );
  assert(updateLesRes.success, "ADMIN successfully updates lesson title and duration");

  // F. Reorder lessons
  const reorderLesRes = await reorderLessonsAction(
    {
      chapterId: createdChapterId!,
      orderedLessonIds: [createdLesson2Id!, createdLesson1Id!],
    },
    adminDeps
  );
  assert(reorderLesRes.success, "ADMIN successfully reorders lessons in transaction");

  const les2Check = await prisma.lesson.findUnique({ where: { id: createdLesson2Id } });
  const les1Check = await prisma.lesson.findUnique({ where: { id: createdLesson1Id } });
  assert(
    les2Check?.order === 1 && les1Check?.order === 2,
    "Deterministic lesson order verified in PostgreSQL (swapped 1 and 2)"
  );

  // ----------------------------------------------------------------------------
  // SECTION 4: Archival and Student-Facing Query Synchronization
  // ----------------------------------------------------------------------------
  console.log("\n--- 4. Archival & Student Synchronization Tests ---");

  // A. Archive Lesson #2
  const archiveLesRes = await archiveLessonAction({ lessonId: createdLesson2Id! }, adminDeps);
  assert(archiveLesRes.success, "ADMIN successfully archives lesson #2");

  // Query as student: verify lesson #2 is excluded
  const studentChapterView = await prisma.chapter.findUnique({
    where: { id: createdChapterId },
    include: {
      lessons: {
        where: { isArchived: false },
        orderBy: { order: "asc" },
      },
    },
  });
  assert(
    studentChapterView?.lessons.length === 1 &&
      studentChapterView.lessons[0].id === createdLesson1Id,
    "Student query excludes archived lesson #2"
  );

  // Restore Lesson #2
  const restoreLesRes = await restoreLessonAction({ lessonId: createdLesson2Id! }, adminDeps);
  assert(restoreLesRes.success, "ADMIN successfully restores lesson #2");

  const studentChapterRestored = await prisma.chapter.findUnique({
    where: { id: createdChapterId },
    include: {
      lessons: {
        where: { isArchived: false },
      },
    },
  });
  assert(
    studentChapterRestored?.lessons.length === 2,
    "Student query includes restored lesson #2"
  );

  // B. Archive Chapter
  const archiveChapRes = await archiveChapterAction({ chapterId: createdChapterId! }, adminDeps);
  assert(archiveChapRes.success, "ADMIN successfully archives chapter");

  // Verify child lessons were NOT deleted
  const lessonsUnderArchived = await prisma.lesson.count({
    where: { chapterId: createdChapterId },
  });
  assert(
    lessonsUnderArchived === 2,
    "Archiving chapter does NOT delete child lessons (non-destructive archival)"
  );

  // Verify student subject query excludes archived chapter
  const studentSubjectView = await prisma.subject.findUnique({
    where: { id: subject.id },
    include: {
      chapters: {
        where: { isArchived: false },
      },
    },
  });
  const containsArchived = studentSubjectView?.chapters.some((c: { id: string }) => c.id === createdChapterId);
  assert(!containsArchived, "Student subject query excludes archived chapter");

  // Restore Chapter
  const restoreChapRes = await restoreChapterAction({ chapterId: createdChapterId! }, adminDeps);
  assert(restoreChapRes.success, "ADMIN successfully restores chapter");

  const studentSubjectRestored = await prisma.subject.findUnique({
    where: { id: subject.id },
    include: {
      chapters: {
        where: { isArchived: false },
      },
    },
  });
  const containsRestored = studentSubjectRestored?.chapters.some((c: { id: string }) => c.id === createdChapterId);
  assert(containsRestored, "Student subject query includes restored chapter");

  // ----------------------------------------------------------------------------
  // SECTION 5: Cleanup & Data Purity Verification
  // ----------------------------------------------------------------------------
  console.log("\n--- 5. Cleanup & Purity Tests ---");

  // Clean up test lesson 1, lesson 2, and test chapter
  await prisma.lesson.deleteMany({
    where: { id: { in: [createdLesson1Id!, createdLesson2Id!] } },
  });
  await prisma.chapter.delete({
    where: { id: createdChapterId! },
  });
  console.log("   ✅ Cleaned up temporary test chapter and test lessons");

  // Verify baseline curriculum counts match 19 subjects, 95 chapters, 291 lessons
  const finalSubjects = await prisma.subject.count({ where: { isArchived: false } });
  const finalChapters = await prisma.chapter.count({ where: { isArchived: false } });
  const finalLessons = await prisma.lesson.count({ where: { isArchived: false } });

  assert(finalSubjects === 19, "Baseline subjects count restored to 19");
  assert(finalChapters === 95, "Baseline chapters count restored to 95");
  assert(finalLessons === 291, "Baseline lessons count restored to 291");

  // Purity verification
  const progressCount = await prisma.lessonProgress.count();
  const enrollmentCount = await prisma.enrollment.count();
  const reviewCount = await prisma.flashcardReview.count();
  const activityCount = await prisma.userActivity.count();

  assert(
    progressCount === 0 && enrollmentCount === 0 && reviewCount === 0 && activityCount === 0,
    "Zero synthetic student records created (LessonProgress, Enrollment, Reviews, Activity remain 0)"
  );

  console.log("\n==========================================");
  console.log(`Curriculum Test Results:`);
  console.log(`  Passed: ${passed}`);
  console.log(`  Failed: ${failed}`);
  console.log("==========================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runCurriculumTests()
  .then(async () => {
    await prisma.$disconnect();
    process.exit(0);
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
