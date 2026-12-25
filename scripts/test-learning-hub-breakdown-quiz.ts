import { PrismaClient, Role, LessonStatus } from "@prisma/client";
// @ts-expect-error Node ESM requires explicit extension under native execution
import * as learningActions from "../src/actions/learning.ts";

const {
  enrollInSubjectAction,
  startLessonAction,
  completeLessonAction,
  submitQuizAction,
} = learningActions;

const prisma = new PrismaClient();

async function runLearningHubBreakdownQuizTests() {
  console.log("==================================================");
  console.log("KNOWRA — Phase G.3.4 Learning Hub, Breakdown & Quiz Test");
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

  // 1. Fetch test actors
  const user1 = await prisma.profile.findFirst({
    where: { email: "user1@knowra.com" },
  });
  if (!user1) throw new Error("Student account user1@knowra.com not found!");

  const admin = await prisma.profile.findFirst({
    where: { role: Role.ADMIN },
  });
  if (!admin) throw new Error("Admin account not found!");

  console.log(`[Config] Student actor: ${user1.email} (${user1.id}) [Role: ${user1.role}]`);
  console.log(`[Config] Admin actor:   ${admin.email} (${admin.id}) [Role: ${admin.role}]\n`);

  const unauthDeps = { getCaller: async () => null };
  const user1Deps = { getCaller: async () => ({ id: user1.id }) };
  const adminDeps = { getCaller: async () => ({ id: admin.id }) };

  // 2. Fetch target subjects & lessons
  const progFundSubject = await prisma.subject.findFirst({
    where: { name: "Programming Fundamentals" },
    include: {
      chapters: {
        where: { isArchived: false },
        orderBy: { order: "asc" },
        include: {
          lessons: {
            where: { isArchived: false },
            orderBy: { order: "asc" },
            include: {
              breakdownContent: {
                include: {
                  concepts: { orderBy: { order: "asc" } },
                  terms: { orderBy: { order: "asc" } },
                  steps: { orderBy: { order: "asc" } },
                  quizQuestions: { orderBy: { order: "asc" } },
                },
              },
            },
          },
        },
      },
    },
  });

  const osSubject = await prisma.subject.findFirst({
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

  if (!progFundSubject) throw new Error("Programming Fundamentals subject not found!");
  if (!osSubject) throw new Error("Operating Systems subject not found!");

  const lessonWithBreakdown = progFundSubject.chapters[0].lessons[0];
  const lessonWithoutBreakdown = progFundSubject.chapters[0].lessons[2]; // 3rd lesson has no breakdown

  if (!lessonWithBreakdown.breakdownContent) {
    throw new Error("Target lesson does not have seeded breakdown content!");
  }

  // Initial cleanup of test records for user1
  await prisma.quizAttempt.deleteMany({ where: { profileId: user1.id } });
  await prisma.userActivity.deleteMany({ where: { profileId: user1.id } });
  await prisma.lessonProgress.deleteMany({ where: { profileId: user1.id } });
  await prisma.enrollment.deleteMany({ where: { profileId: user1.id } });

  // ----------------------------------------------------------------------------
  // SECTION 1: Learning Hub Data & Empty State Tests
  // ----------------------------------------------------------------------------
  console.log("--- 1. Learning Hub Data & Empty State Tests ---");

  // A. Initially 0 enrollments
  const initialEnrollments = await prisma.enrollment.count({ where: { profileId: user1.id } });
  assert(initialEnrollments === 0, "Initial enrollment state is strictly 0 for user1");

  // B. Enroll user1 in Programming Fundamentals
  const enrollRes = await enrollInSubjectAction({ subjectId: progFundSubject.id }, user1Deps);
  assert(enrollRes.success, "user1 successfully enrolled in Programming Fundamentals");

  const enrolledCount = await prisma.enrollment.count({ where: { profileId: user1.id } });
  assert(enrolledCount === 1, "Enrolled subjects count in PostgreSQL is now exactly 1");

  // C. Start lesson 1 -> verify IN_PROGRESS status
  const startRes = await startLessonAction({ lessonId: lessonWithBreakdown.id }, user1Deps);
  assert(startRes.success, "user1 successfully started lesson 1 (Architecture of a Computer Program)");

  const progressRecord = await prisma.lessonProgress.findUnique({
    where: { profileId_lessonId: { profileId: user1.id, lessonId: lessonWithBreakdown.id } },
  });
  assert(progressRecord?.status === LessonStatus.IN_PROGRESS, "LessonProgress status in PostgreSQL is IN_PROGRESS");

  // D. Complete lesson 1
  const completeRes = await completeLessonAction({ lessonId: lessonWithBreakdown.id }, user1Deps);
  assert(completeRes.success, "user1 successfully completed lesson 1");

  const completedProgress = await prisma.lessonProgress.findUnique({
    where: { profileId_lessonId: { profileId: user1.id, lessonId: lessonWithBreakdown.id } },
  });
  assert(completedProgress?.status === LessonStatus.COMPLETED, "LessonProgress status in PostgreSQL is COMPLETED");

  // ----------------------------------------------------------------------------
  // SECTION 2: Dynamic Lesson Breakdown Tests
  // ----------------------------------------------------------------------------
  console.log("\n--- 2. Dynamic Lesson Breakdown Tests ---");

  const breakdown = lessonWithBreakdown.breakdownContent;
  assert(breakdown !== null, "BreakdownContent loaded from PostgreSQL");
  assert(breakdown.overview.length > 50, "Overview contains rich academic prose (> 50 chars)");
  assert(breakdown.summary.length > 20, "Summary contains valid synthesis");
  assert(breakdown.readingTimeMinutes === 7, `Reading time is ${breakdown.readingTimeMinutes} min`);
  assert(breakdown.concepts.length === 3, `Concepts count is exactly 3 (found ${breakdown.concepts.length})`);
  assert(breakdown.terms.length === 4, `Terms count is exactly 4 (found ${breakdown.terms.length})`);
  assert(breakdown.steps.length === 4, `Steps count is exactly 4 (found ${breakdown.steps.length})`);
  assert(breakdown.quizQuestions.length === 3, `Quiz questions count is exactly 3 (found ${breakdown.quizQuestions.length})`);

  // Verify non-authored lesson returns null breakdown gracefully
  assert(
    lessonWithoutBreakdown.breakdownContent === null || lessonWithoutBreakdown.breakdownContent === undefined,
    "Unauthored lesson has null breakdownContent (no fabricated fallback)"
  );

  // ----------------------------------------------------------------------------
  // SECTION 3: Server-Side Quiz Security & Anti-Cheat Tests
  // ----------------------------------------------------------------------------
  console.log("\n--- 3. Server-Side Quiz Security & Anti-Cheat Tests ---");

  const q1 = breakdown.quizQuestions[0];
  const q2 = breakdown.quizQuestions[1];
  const q3 = breakdown.quizQuestions[2];

  // A. Unauthenticated caller rejected
  const unauthQuizRes = await submitQuizAction(
    {
      lessonId: lessonWithBreakdown.id,
      answers: [{ questionId: q1.id, selectedOptionIndex: q1.correctOptionIndex }],
    },
    unauthDeps
  );
  assert(!unauthQuizRes.success, "Unauthenticated caller rejected from submitting quiz");

  // B. ADMIN caller rejected from student quiz
  const adminQuizRes = await submitQuizAction(
    {
      lessonId: lessonWithBreakdown.id,
      answers: [{ questionId: q1.id, selectedOptionIndex: q1.correctOptionIndex }],
    },
    adminDeps
  );
  assert(!adminQuizRes.success, "ADMIN caller rejected from submitting quiz with 403 Forbidden");

  // C. Unenrolled subject quiz rejected
  const unenrolledLesson = osSubject.chapters[0].lessons[0];
  const unenrolledQuizRes = await submitQuizAction(
    {
      lessonId: unenrolledLesson.id,
      answers: [{ questionId: q1.id, selectedOptionIndex: 0 }],
    },
    user1Deps
  );
  assert(!unenrolledQuizRes.success, "Quiz submission rejected for unenrolled subject ('Enrollment required')");

  // D. Foreign question ID rejected
  const fakeQuestionRes = await submitQuizAction(
    {
      lessonId: lessonWithBreakdown.id,
      answers: [{ questionId: "00000000-0000-0000-0000-000000000000", selectedOptionIndex: 0 }],
    },
    user1Deps
  );
  assert(!fakeQuestionRes.success, "Foreign question ID rejected by server-side validation");

  // E. Valid Quiz Submission with genuine server-side scoring
  // Answer q1 correctly, q2 correctly, q3 incorrectly
  const wrongOptionQ3 = (q3.correctOptionIndex + 1) % q3.options.length;
  const validSubmission = await submitQuizAction(
    {
      lessonId: lessonWithBreakdown.id,
      answers: [
        { questionId: q1.id, selectedOptionIndex: q1.correctOptionIndex }, // correct
        { questionId: q2.id, selectedOptionIndex: q2.correctOptionIndex }, // correct
        { questionId: q3.id, selectedOptionIndex: wrongOptionQ3 },         // incorrect
      ],
    },
    user1Deps
  );

  assert(validSubmission.success, "Valid quiz submission accepted by server");
  assert(validSubmission.data?.score === 2, `Server calculated score is strictly 2 out of 3 (got ${validSubmission.data?.score})`);
  assert(validSubmission.data?.percentage === 67, `Server calculated percentage is 67% (got ${validSubmission.data?.percentage}%)`);
  assert(validSubmission.data?.passed === true, "Quiz passed status is true (>= 60%)");

  // Verify correctOptionIndex and explanations are now revealed in server response
  const resQ1 = validSubmission.data?.results.find((r) => r.questionId === q1.id);
  const resQ3 = validSubmission.data?.results.find((r) => r.questionId === q3.id);
  assert(resQ1?.isCorrect === true, "Question 1 evaluated as correct on server");
  assert(resQ3?.isCorrect === false, "Question 3 evaluated as incorrect on server");
  assert(resQ1?.explanation === q1.explanation, "Question 1 explanation revealed post-submission");

  // ----------------------------------------------------------------------------
  // SECTION 4: Quiz Attempt & Activity Persistence Tests
  // ----------------------------------------------------------------------------
  console.log("\n--- 4. Quiz Attempt & Activity Persistence Tests ---");

  // Verify persistence in PostgreSQL quiz_attempts table
  const attemptRecord = await prisma.quizAttempt.findFirst({
    where: { profileId: user1.id, lessonId: lessonWithBreakdown.id },
  });

  assert(attemptRecord !== null, "QuizAttempt record persisted in PostgreSQL");
  assert(attemptRecord?.score === 2, `Persisted score in PostgreSQL is 2 (found ${attemptRecord?.score})`);
  assert(attemptRecord?.totalQuestions === 3, "Persisted totalQuestions in PostgreSQL is 3");
  assert(attemptRecord?.profileId === user1.id, "QuizAttempt profileId matches authenticated user1 ID");

  // Verify genuine UserActivity entry recorded
  const activity = await prisma.userActivity.findFirst({
    where: { profileId: user1.id, action: "QUIZ_COMPLETED" },
    orderBy: { occurredAt: "desc" },
  });
  assert(activity !== null, "Genuine UserActivity entry recorded in PostgreSQL ('QUIZ_COMPLETED')");
  assert(
    activity?.description.includes("2/3"),
    `Activity description correctly records score '${activity?.description}'`
  );

  // ----------------------------------------------------------------------------
  // SECTION 5: Cleanup & Baseline State Restoration
  // ----------------------------------------------------------------------------
  console.log("\n--- 5. Restoring Baseline State ---");

  await prisma.quizAttempt.deleteMany({ where: { profileId: user1.id } });
  await prisma.userActivity.deleteMany({ where: { profileId: user1.id } });
  await prisma.lessonProgress.deleteMany({ where: { profileId: user1.id } });
  await prisma.enrollment.deleteMany({ where: { profileId: user1.id } });

  const remainingAttempts = await prisma.quizAttempt.count({ where: { profileId: user1.id } });
  const remainingActivities = await prisma.userActivity.count({ where: { profileId: user1.id } });
  const remainingProgress = await prisma.lessonProgress.count({ where: { profileId: user1.id } });
  const remainingEnrollments = await prisma.enrollment.count({ where: { profileId: user1.id } });

  assert(remainingAttempts === 0, "Test quiz attempts cleanly deleted");
  assert(remainingActivities === 0, "Test activities cleanly deleted");
  assert(remainingProgress === 0, "Test lesson progress cleanly deleted");
  assert(remainingEnrollments === 0, "Test enrollments cleanly deleted");

  console.log("\n==========================================");
  console.log("Learning Hub, Breakdown & Quiz Test Results:");
  console.log(`  Passed: ${passed}`);
  console.log(`  Failed: ${failed}`);
  console.log("==========================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runLearningHubBreakdownQuizTests()
  .then(async () => {
    await prisma.$disconnect();
    process.exit(0);
  })
  .catch(async (e) => {
    console.error("Test execution failed:", e);
    await prisma.$disconnect();
    process.exit(1);
  });

