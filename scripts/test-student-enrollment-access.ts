import { PrismaClient, Role, LessonStatus } from "@prisma/client";
// @ts-expect-error Node ESM requires explicit extension under native execution
import * as learningActions from "../src/actions/learning.ts";

const {
  enrollInSubjectAction,
  startLessonAction,
  completeLessonAction,
} = learningActions;

const prisma = new PrismaClient();

async function runEnrollmentAndAccessTests() {
  console.log("==================================================");
  console.log("KNOWRA — Phase G.3.5 Student Enrollment & Learning Access Test");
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

  // 1. Fetch user1@knowra.com and an ADMIN actor
  const user1 = await prisma.profile.findFirst({
    where: { email: "user1@knowra.com" },
    select: { id: true, email: true, role: true },
  });
  const admin = await prisma.profile.findFirst({
    where: { role: Role.ADMIN },
    select: { id: true, email: true, role: true },
  });

  if (!user1) throw new Error("user1@knowra.com not found in database!");
  if (!admin) throw new Error("No ADMIN user found in database!");

  console.log(`[Config] Student actor: ${user1.email} (${user1.id}) [Role: ${user1.role}]`);
  console.log(`[Config] Admin actor:   ${admin.email} (${admin.id}) [Role: ${admin.role}]\n`);

  const unauthDeps = { getCaller: async () => null };
  const adminDeps = { getCaller: async () => ({ id: admin.id }) };
  const user1Deps = { getCaller: async () => ({ id: user1.id }) };

  // Fetch target test subjects
  const enrolledSubject = await prisma.subject.findUnique({
    where: { name: "Web Fundamentals" },
    include: {
      chapters: {
        where: { isArchived: false },
        orderBy: { order: "asc" },
        include: {
          lessons: {
            where: { isArchived: false },
            orderBy: { order: "asc" },
          },
        },
      },
    },
  });

  const unenrolledSubject = await prisma.subject.findUnique({
    where: { name: "Operating Systems" },
    include: {
      chapters: {
        where: { isArchived: false },
        orderBy: { order: "asc" },
        include: {
          lessons: {
            where: { isArchived: false },
            orderBy: { order: "asc" },
          },
        },
      },
    },
  });

  if (!enrolledSubject) throw new Error("Subject 'Web Fundamentals' not found!");
  if (!unenrolledSubject) throw new Error("Subject 'Operating Systems' not found!");

  const targetLesson1 = enrolledSubject.chapters[0].lessons[0];
  const targetLesson2 = enrolledSubject.chapters[0].lessons[1];
  const unenrolledLesson = unenrolledSubject.chapters[0].lessons[0];

  // Initial cleanup of any previous test records for user1
  await prisma.lessonProgress.deleteMany({ where: { profileId: user1.id } });
  await prisma.enrollment.deleteMany({ where: { profileId: user1.id } });

  // ----------------------------------------------------------------------------
  // SECTION 1: Catalog & Program Discovery Tests
  // ----------------------------------------------------------------------------
  console.log("--- 1. Program Discovery Tests ---");

  const activeSubjects = await prisma.subject.findMany({
    where: { isArchived: false },
    select: { id: true, name: true, category: true },
  });
  assert(activeSubjects.length === 19, "All 19 active undergraduate CSE subjects discovered");

  // ----------------------------------------------------------------------------
  // SECTION 2: Authorization & Boundary Protection Tests
  // ----------------------------------------------------------------------------
  console.log("\n--- 2. Authorization Boundary Protection Tests ---");

  // Unauthenticated caller rejected from enrollment
  const unauthEnrollRes = await enrollInSubjectAction(
    { subjectId: enrolledSubject.id },
    unauthDeps
  );
  assert(
    !unauthEnrollRes.success && unauthEnrollRes.error?.includes("Unauthorized"),
    "Unauthenticated caller rejected from enrollment with 401 Unauthorized"
  );

  // ADMIN caller rejected from enrollment (strict role separation: admins don't enroll in student courses)
  const adminEnrollRes = await enrollInSubjectAction(
    { subjectId: enrolledSubject.id },
    adminDeps
  );
  assert(
    !adminEnrollRes.success && adminEnrollRes.error?.includes("Forbidden"),
    "ADMIN caller rejected from student enrollment with 403 Forbidden"
  );

  // Unauthenticated caller rejected from starting lesson
  const unauthLessonRes = await startLessonAction(
    { lessonId: targetLesson1.id },
    unauthDeps
  );
  assert(
    !unauthLessonRes.success && unauthLessonRes.error?.includes("Unauthorized"),
    "Unauthenticated caller rejected from starting lesson with 401 Unauthorized"
  );

  // ADMIN caller rejected from starting lesson
  const adminLessonRes = await startLessonAction(
    { lessonId: targetLesson1.id },
    adminDeps
  );
  assert(
    !adminLessonRes.success && adminLessonRes.error?.includes("Forbidden"),
    "ADMIN caller rejected from starting lesson with 403 Forbidden"
  );

  // Non-existent subject ID rejected
  const fakeSubjectRes = await enrollInSubjectAction(
    { subjectId: "00000000-0000-0000-0000-000000000000" },
    user1Deps
  );
  assert(
    !fakeSubjectRes.success && fakeSubjectRes.error?.includes("not found"),
    "Non-existent subject ID is rejected"
  );

  // ----------------------------------------------------------------------------
  // SECTION 3: Secure Student Enrollment Tests
  // ----------------------------------------------------------------------------
  console.log("\n--- 3. Secure Student Enrollment Tests ---");

  // Student user1 enrolls in Web Engineering
  const enrollRes = await enrollInSubjectAction(
    { subjectId: enrolledSubject.id },
    user1Deps
  );
  assert(
    enrollRes.success && Boolean(enrollRes.data?.enrollmentId),
    `user1 successfully enrolled in '${enrolledSubject.name}'`
  );
  const enrollmentId = enrollRes.data?.enrollmentId;

  // Confirm Enrollment record exists in PostgreSQL
  const dbEnrollment = await prisma.enrollment.findUnique({
    where: {
      profileId_subjectId: {
        profileId: user1.id,
        subjectId: enrolledSubject.id,
      },
    },
  });
  assert(
    dbEnrollment !== null && dbEnrollment.id === enrollmentId,
    "Enrollment record verified directly in PostgreSQL database"
  );

  // Duplicate enrollment attempt (must be safe & idempotent)
  const dupEnrollRes = await enrollInSubjectAction(
    { subjectId: enrolledSubject.id },
    user1Deps
  );
  assert(
    dupEnrollRes.success && dupEnrollRes.data?.enrollmentId === enrollmentId,
    "Duplicate enrollment handled safely and idempotently without errors"
  );

  // ----------------------------------------------------------------------------
  // SECTION 4: Learning Access & Enrollment Gate Tests
  // ----------------------------------------------------------------------------
  console.log("\n--- 4. Learning Access & Enrollment Gate Tests ---");

  // Attempt to access lesson in UNENROLLED subject (Operating Systems)
  const unenrolledStartRes = await startLessonAction(
    { lessonId: unenrolledLesson.id },
    user1Deps
  );
  assert(
    !unenrolledStartRes.success && unenrolledStartRes.error?.includes("Enrollment required"),
    "Direct lesson access to unenrolled subject is denied ('Enrollment required')"
  );

  const unenrolledCompleteRes = await completeLessonAction(
    { lessonId: unenrolledLesson.id },
    user1Deps
  );
  assert(
    !unenrolledCompleteRes.success && unenrolledCompleteRes.error?.includes("Enrollment required"),
    "Lesson completion in unenrolled subject is denied ('Enrollment required')"
  );

  // Access lesson in ENROLLED subject (Web Engineering)
  const enrolledStartRes = await startLessonAction(
    { lessonId: targetLesson1.id },
    user1Deps
  );
  assert(
    enrolledStartRes.success && enrolledStartRes.data?.status === LessonStatus.IN_PROGRESS,
    `Successfully started lesson 1 '${targetLesson1.title}' (status: IN_PROGRESS)`
  );

  // Verify in PostgreSQL that progress was created
  const dbProgress1 = await prisma.lessonProgress.findUnique({
    where: {
      profileId_lessonId: {
        profileId: user1.id,
        lessonId: targetLesson1.id,
      },
    },
  });
  assert(
    dbProgress1?.status === LessonStatus.IN_PROGRESS && dbProgress1.startedAt !== null,
    "LessonProgress IN_PROGRESS verified in PostgreSQL with startedAt timestamp"
  );

  // ----------------------------------------------------------------------------
  // SECTION 5: Lesson Progress Completion & Calculations
  // ----------------------------------------------------------------------------
  console.log("\n--- 5. Lesson Progress Completion & Calculations ---");

  // Complete Lesson 1
  const complete1Res = await completeLessonAction(
    { lessonId: targetLesson1.id },
    user1Deps
  );
  assert(
    complete1Res.success && complete1Res.data?.status === LessonStatus.COMPLETED,
    `Successfully completed lesson 1 '${targetLesson1.title}' (status: COMPLETED)`
  );

  const dbCompleted1 = await prisma.lessonProgress.findUnique({
    where: {
      profileId_lessonId: {
        profileId: user1.id,
        lessonId: targetLesson1.id,
      },
    },
  });
  assert(
    dbCompleted1?.status === LessonStatus.COMPLETED && dbCompleted1.completedAt !== null,
    "LessonProgress COMPLETED verified in PostgreSQL with completedAt timestamp"
  );

  // Starting an already completed lesson does not downgrade it
  const restartRes = await startLessonAction(
    { lessonId: targetLesson1.id },
    user1Deps
  );
  assert(
    restartRes.success && restartRes.data?.status === LessonStatus.COMPLETED,
    "Starting an already completed lesson preserves COMPLETED status (no downgrade)"
  );

  // Complete Lesson 2 as well
  await completeLessonAction({ lessonId: targetLesson2.id }, user1Deps);
  const dbCompleted2 = await prisma.lessonProgress.findUnique({
    where: {
      profileId_lessonId: {
        profileId: user1.id,
        lessonId: targetLesson2.id,
      },
    },
  });
  assert(
    dbCompleted2?.status === LessonStatus.COMPLETED,
    `Successfully completed lesson 2 '${targetLesson2.title}'`
  );

  // ----------------------------------------------------------------------------
  // SECTION 6: Dashboard Progress Reflection Tests
  // ----------------------------------------------------------------------------
  console.log("\n--- 6. Dashboard Progress Reflection Tests ---");

  // Calculate genuine dashboard progress for user1
  const userEnrollments = await prisma.enrollment.findMany({
    where: { profileId: user1.id },
    include: {
      subject: {
        include: {
          chapters: {
            where: { isArchived: false },
            include: { lessons: { where: { isArchived: false } } },
          },
        },
      },
    },
  });

  const userCompletedLessons = await prisma.lessonProgress.findMany({
    where: { profileId: user1.id, status: LessonStatus.COMPLETED },
    select: { lessonId: true },
  });
  const completedSet = new Set(userCompletedLessons.map((l) => l.lessonId));

  const totalSubjectLessons = enrolledSubject.chapters.reduce(
    (acc: number, ch) => acc + ch.lessons.length,
    0
  );
  const completedInSubject = enrolledSubject.chapters.reduce(
    (acc: number, ch) => acc + ch.lessons.filter((l) => completedSet.has(l.id)).length,
    0
  );
  const expectedProgress = Math.round((completedInSubject / totalSubjectLessons) * 100);

  assert(userEnrollments.length === 1, "Dashboard queries reflect exactly 1 enrolled subject");
  assert(completedInSubject === 2, "Dashboard queries reflect exactly 2 completed lessons");
  assert(
    expectedProgress === Math.round((2 / 15) * 100),
    `Dashboard calculated progress is exactly ${expectedProgress}% (2 / 15 lessons)`
  );

  // ----------------------------------------------------------------------------
  // SECTION 7: Cleanup & Baseline Restoration
  // ----------------------------------------------------------------------------
  console.log("\n--- 7. Cleanup & Baseline State Restoration ---");

  await prisma.lessonProgress.deleteMany({ where: { profileId: user1.id } });
  await prisma.enrollment.deleteMany({ where: { profileId: user1.id } });

  const finalEnrollments = await prisma.enrollment.count();
  const finalProgress = await prisma.lessonProgress.count();

  assert(finalEnrollments === 0, "All test enrollments cleaned up (count restored to 0)");
  assert(finalProgress === 0, "All test lesson progress cleaned up (count restored to 0)");

  console.log("\n==========================================");
  console.log(`Enrollment & Access Test Results:`);
  console.log(`  Passed: ${passed}`);
  console.log(`  Failed: ${failed}`);
  console.log("==========================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runEnrollmentAndAccessTests()
  .then(async () => {
    await prisma.$disconnect();
    process.exit(0);
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
