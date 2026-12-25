"use server";

// @ts-expect-error Node ESM requires explicit extension under native execution
import { createClient } from "../lib/supabase/server.ts";
// @ts-expect-error Node ESM requires explicit extension under native execution
import { prisma } from "../lib/db.ts";
import { revalidatePath } from "next/cache.js";
import { Role, LessonStatus, Prisma } from "@prisma/client";

function safeRevalidatePath(path: string) {
  try {
    revalidatePath(path);
  } catch {
    // Gracefully handle execution outside Next.js request scope (e.g. CLI test scripts)
  }
}

export interface ActionResult<T = unknown> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
}

/**
 * Dependency injection options for testing actions in isolation.
 * Strictly ignored in production environments.
 */
export interface LearningActionDeps {
  getCaller?: () => Promise<{ id: string } | null>;
}

/**
 * Verifies that the current caller is authenticated and possesses the USER role in the database.
 * Supports optional test-only dependency injection for CLI test suites.
 */
async function verifyUserCaller(deps?: LearningActionDeps): Promise<
  { authorized: true; userId: string } | { authorized: false; error: string; statusCode: 401 | 403 }
> {
  try {
    let callerId: string | null = null;

    if (process.env.NODE_ENV !== "production" && deps?.getCaller) {
      const mockUser = await deps.getCaller();
      callerId = mockUser?.id || null;
    } else {
      const supabase = await createClient();
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        return { authorized: false, error: "Unauthorized: Please log in.", statusCode: 401 };
      }
      callerId = user.id;
    }

    if (!callerId) {
      return { authorized: false, error: "Unauthorized: Please log in.", statusCode: 401 };
    }

    const profile = await prisma.profile.findUnique({
      where: { id: callerId },
      select: { role: true },
    });

    if (!profile || profile.role !== Role.USER) {
      return {
        authorized: false,
        error: "Forbidden: Student privileges required.",
        statusCode: 403,
      };
    }

    return { authorized: true, userId: callerId };
  } catch (error) {
    console.error("verifyUserCaller unexpected error:", error);
    return { authorized: false, error: "Authentication verification failed.", statusCode: 401 };
  }
}

// ==============================================================================
// 1. ENROLLMENT SERVER ACTIONS
// ==============================================================================

export interface EnrollSubjectInput {
  subjectId: string;
}

/**
 * Enrolls the authenticated student into an active subject.
 * Idempotent: if already enrolled, returns success with the existing enrollment ID.
 */
export async function enrollInSubjectAction(
  input: EnrollSubjectInput,
  deps?: LearningActionDeps
): Promise<ActionResult<{ enrollmentId: string }>> {
  try {
    const auth = await verifyUserCaller(deps);
    if (!auth.authorized) {
      return { success: false, error: auth.error };
    }

    const subjectId = input.subjectId?.trim();
    if (!subjectId) {
      return { success: false, error: "Subject ID is required." };
    }

    // Verify subject exists and is active (not archived)
    const subject = await prisma.subject.findUnique({
      where: { id: subjectId },
      select: { id: true, name: true, isArchived: true },
    });

    if (!subject || subject.isArchived) {
      return { success: false, error: "Subject not found or is currently archived." };
    }

    // Check existing enrollment
    const existing = await prisma.enrollment.findUnique({
      where: {
        profileId_subjectId: {
          profileId: auth.userId,
          subjectId,
        },
      },
    });

    if (existing) {
      return {
        success: true,
        message: `You are already enrolled in ${subject.name}.`,
        data: { enrollmentId: existing.id },
      };
    }

    // Create enrollment with race-condition safety via upsert
    const enrollment = await prisma.enrollment.upsert({
      where: {
        profileId_subjectId: {
          profileId: auth.userId,
          subjectId,
        },
      },
      create: {
        profileId: auth.userId,
        subjectId,
      },
      update: {},
    });

    safeRevalidatePath("/dashboard");
    safeRevalidatePath("/subjects");
    safeRevalidatePath(`/subjects/${subjectId}`);
    safeRevalidatePath("/learn");

    return {
      success: true,
      message: `Successfully enrolled in ${subject.name}!`,
      data: { enrollmentId: enrollment.id },
    };
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      // Handled duplicate concurrent enrollment gracefully
      const existing = await prisma.enrollment.findUnique({
        where: {
          profileId_subjectId: {
            profileId: (await verifyUserCaller(deps)).authorized ? (await verifyUserCaller(deps) as { userId: string }).userId : "",
            subjectId: input.subjectId,
          },
        },
      });
      if (existing) {
        return {
          success: true,
          message: "You are already enrolled in this subject.",
          data: { enrollmentId: existing.id },
        };
      }
    }
    console.error("enrollInSubjectAction error:", error);
    return { success: false, error: "Database error during subject enrollment." };
  }
}

// ==============================================================================
// 2. LESSON PROGRESS SERVER ACTIONS
// ==============================================================================

export interface StartLessonInput {
  lessonId: string;
}

/**
 * Starts a lesson for the authenticated student and transitions status to IN_PROGRESS.
 * Requires active enrollment in the parent subject.
 */
export async function startLessonAction(
  input: StartLessonInput,
  deps?: LearningActionDeps
): Promise<ActionResult<{ progressId: string; status: LessonStatus }>> {
  try {
    const auth = await verifyUserCaller(deps);
    if (!auth.authorized) {
      return { success: false, error: auth.error };
    }

    const lessonId = input.lessonId?.trim();
    if (!lessonId) {
      return { success: false, error: "Lesson ID is required." };
    }

    // Fetch lesson with hierarchy and archival checks
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        chapter: {
          include: {
            subject: {
              select: { id: true, isArchived: true },
            },
          },
        },
      },
    });

    if (!lesson || lesson.isArchived || lesson.chapter.isArchived || lesson.chapter.subject.isArchived) {
      return { success: false, error: "Lesson not found or is currently archived." };
    }

    const subjectId = lesson.chapter.subject.id;

    // Verify enrollment
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        profileId_subjectId: {
          profileId: auth.userId,
          subjectId,
        },
      },
    });

    if (!enrollment) {
      return {
        success: false,
        error: "Enrollment required: You must be enrolled in this subject to start lessons.",
      };
    }

    // Check existing progress - don't downgrade COMPLETED to IN_PROGRESS
    const existingProgress = await prisma.lessonProgress.findUnique({
      where: {
        profileId_lessonId: {
          profileId: auth.userId,
          lessonId,
        },
      },
    });

    if (existingProgress?.status === LessonStatus.COMPLETED) {
      return {
        success: true,
        message: "Lesson is already completed.",
        data: { progressId: existingProgress.id, status: LessonStatus.COMPLETED },
      };
    }

    const now = new Date();
    const progress = await prisma.lessonProgress.upsert({
      where: {
        profileId_lessonId: {
          profileId: auth.userId,
          lessonId,
        },
      },
      create: {
        profileId: auth.userId,
        lessonId,
        status: LessonStatus.IN_PROGRESS,
        startedAt: now,
      },
      update: {
        status: LessonStatus.IN_PROGRESS,
        startedAt: existingProgress?.startedAt || now,
      },
    });

    safeRevalidatePath("/dashboard");
    safeRevalidatePath("/subjects");
    safeRevalidatePath(`/subjects/${subjectId}`);
    safeRevalidatePath(`/subjects/${subjectId}/lessons/${lessonId}`);
    safeRevalidatePath("/learn");

    return {
      success: true,
      message: "Lesson started.",
      data: { progressId: progress.id, status: progress.status },
    };
  } catch (error) {
    console.error("startLessonAction error:", error);
    return { success: false, error: "Database error while updating lesson progress." };
  }
}

export interface CompleteLessonInput {
  lessonId: string;
}

/**
 * Marks a lesson as COMPLETED for the authenticated student.
 * Requires active enrollment in the parent subject.
 */
export async function completeLessonAction(
  input: CompleteLessonInput,
  deps?: LearningActionDeps
): Promise<ActionResult<{ progressId: string; status: LessonStatus }>> {
  try {
    const auth = await verifyUserCaller(deps);
    if (!auth.authorized) {
      return { success: false, error: auth.error };
    }

    const lessonId = input.lessonId?.trim();
    if (!lessonId) {
      return { success: false, error: "Lesson ID is required." };
    }

    // Fetch lesson with hierarchy and archival checks
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        chapter: {
          include: {
            subject: {
              select: { id: true, isArchived: true },
            },
          },
        },
      },
    });

    if (!lesson || lesson.isArchived || lesson.chapter.isArchived || lesson.chapter.subject.isArchived) {
      return { success: false, error: "Lesson not found or is currently archived." };
    }

    const subjectId = lesson.chapter.subject.id;

    // Verify enrollment
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        profileId_subjectId: {
          profileId: auth.userId,
          subjectId,
        },
      },
    });

    if (!enrollment) {
      return {
        success: false,
        error: "Enrollment required: You must be enrolled in this subject to complete lessons.",
      };
    }

    const now = new Date();
    const existing = await prisma.lessonProgress.findUnique({
      where: {
        profileId_lessonId: {
          profileId: auth.userId,
          lessonId,
        },
      },
    });

    const progress = await prisma.lessonProgress.upsert({
      where: {
        profileId_lessonId: {
          profileId: auth.userId,
          lessonId,
        },
      },
      create: {
        profileId: auth.userId,
        lessonId,
        status: LessonStatus.COMPLETED,
        startedAt: now,
        completedAt: now,
      },
      update: {
        status: LessonStatus.COMPLETED,
        completedAt: now,
        startedAt: existing?.startedAt || now,
      },
    });

    safeRevalidatePath("/dashboard");
    safeRevalidatePath("/subjects");
    safeRevalidatePath(`/subjects/${subjectId}`);
    safeRevalidatePath(`/subjects/${subjectId}/lessons/${lessonId}`);
    safeRevalidatePath("/learn");

    return {
      success: true,
      message: "Lesson marked as completed!",
      data: { progressId: progress.id, status: progress.status },
    };
  } catch (error) {
    console.error("completeLessonAction error:", error);
    return { success: false, error: "Database error while completing lesson." };
  }
}

// ==============================================================================
// 3. QUIZ SUBMISSION SERVER ACTIONS
// ==============================================================================

export interface QuizSubmissionInput {
  lessonId: string;
  answers: Array<{
    questionId: string;
    selectedOptionIndex: number;
  }>;
}

export interface QuestionResult {
  questionId: string;
  selectedOptionIndex: number;
  correctOptionIndex: number;
  isCorrect: boolean;
  explanation: string;
}

export interface QuizSubmissionResult {
  attemptId: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  results: QuestionResult[];
}

/**
 * Validates, scores, and persists a student quiz attempt server-side.
 * Never trusts client scores or correct answer flags.
 * Strips and protects correct answers until after submission.
 */
export async function submitQuizAction(
  input: QuizSubmissionInput,
  deps?: LearningActionDeps
): Promise<ActionResult<QuizSubmissionResult>> {
  try {
    const auth = await verifyUserCaller(deps);
    if (!auth.authorized) {
      return { success: false, error: auth.error };
    }

    const { lessonId, answers } = input;
    if (!lessonId || typeof lessonId !== "string") {
      return { success: false, error: "Invalid lesson ID provided." };
    }

    if (!Array.isArray(answers) || answers.length === 0) {
      return { success: false, error: "Answers must be a non-empty array." };
    }

    // 1. Fetch Lesson, Chapter, Subject, and Breakdown Quiz Questions
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        chapter: {
          include: {
            subject: {
              select: { id: true, name: true, isArchived: true },
            },
          },
        },
        breakdownContent: {
          include: {
            quizQuestions: {
              orderBy: { order: "asc" },
            },
          },
        },
      },
    });

    if (
      !lesson ||
      lesson.isArchived ||
      lesson.chapter.isArchived ||
      lesson.chapter.subject.isArchived
    ) {
      return { success: false, error: "Lesson not found or is archived." };
    }

    if (!lesson.breakdownContent || lesson.breakdownContent.quizQuestions.length === 0) {
      return { success: false, error: "No quiz questions available for this lesson." };
    }

    // 2. Verify Enrollment
    const enrollment = await prisma.enrollment.findUnique({
      where: {
        profileId_subjectId: {
          profileId: auth.userId,
          subjectId: lesson.chapter.subjectId,
        },
      },
    });

    if (!enrollment) {
      return {
        success: false,
        error: "Enrollment required: You must be enrolled in this subject to submit quiz attempts.",
      };
    }

    // 3. Map questions and validate submission
    const questions = lesson.breakdownContent.quizQuestions;
    const questionMap = new Map(questions.map((q) => [q.id, q]));

    // Check for foreign question IDs
    for (const ans of answers) {
      if (!questionMap.has(ans.questionId)) {
        return {
          success: false,
          error: `Invalid question submission: Question '${ans.questionId}' does not belong to this lesson.`,
        };
      }
    }

    // 4. Server-Side Scoring
    let score = 0;
    const totalQuestions = questions.length;
    const submittedAnswerMap = new Map(
      answers.map((a) => [a.questionId, a.selectedOptionIndex])
    );

    const results: QuestionResult[] = [];

    for (const q of questions) {
      const selectedIndex = submittedAnswerMap.get(q.id);
      const hasAnswered = typeof selectedIndex === "number";
      const validIndex =
        hasAnswered &&
        Number.isInteger(selectedIndex) &&
        selectedIndex >= 0 &&
        selectedIndex < q.options.length;

      const userChoice = validIndex ? selectedIndex : -1;
      const isCorrect = userChoice === q.correctOptionIndex;

      if (isCorrect) {
        score++;
      }

      results.push({
        questionId: q.id,
        selectedOptionIndex: userChoice,
        correctOptionIndex: q.correctOptionIndex,
        isCorrect,
        explanation: q.explanation,
      });
    }

    const percentage = Math.round((score / totalQuestions) * 100);
    const passed = percentage >= 60;

    // 5. Persist QuizAttempt in PostgreSQL
    const attempt = await prisma.quizAttempt.create({
      data: {
        profileId: auth.userId,
        lessonId: lesson.id,
        score,
        totalQuestions,
        answers: results.map((r) => ({
          questionId: r.questionId,
          selectedOptionIndex: r.selectedOptionIndex,
          isCorrect: r.isCorrect,
        })),
      },
    });

    // 6. Record Genuine UserActivity
    await prisma.userActivity.create({
      data: {
        profileId: auth.userId,
        action: "QUIZ_COMPLETED",
        description: `Scored ${score}/${totalQuestions} (${percentage}%) on quiz for "${lesson.title}"`,
      },
    });

    // 7. Update UserStats (XP + lastActiveAt)
    try {
      await prisma.userStats.upsert({
        where: { profileId: auth.userId },
        create: {
          profileId: auth.userId,
          xp: score * 10,
          lastActiveAt: new Date(),
        },
        update: {
          xp: { increment: score * 10 },
          lastActiveAt: new Date(),
        },
      });
    } catch {
      // Non-fatal if stats update fails
    }

    // 8. Revalidate Caches
    safeRevalidatePath("/dashboard");
    safeRevalidatePath("/learn");
    safeRevalidatePath(`/learn/breakdown/${lesson.id}`);
    safeRevalidatePath(`/subjects/${lesson.chapter.subjectId}/lessons/${lesson.id}`);

    return {
      success: true,
      message: `Quiz completed! You scored ${score} out of ${totalQuestions}.`,
      data: {
        attemptId: attempt.id,
        score,
        totalQuestions,
        percentage,
        passed,
        results,
      },
    };
  } catch (error) {
    console.error("submitQuizAction error:", error);
    return { success: false, error: "Database error while processing quiz submission." };
  }
}


