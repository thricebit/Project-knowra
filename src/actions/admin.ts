"use server";

// @ts-expect-error Node ESM requires explicit extension under native execution
import { createClient } from "../lib/supabase/server.ts";
// @ts-expect-error Node ESM requires explicit extension under native execution
import { prisma } from "../lib/db.ts";
import { revalidatePath, updateTag } from "next/cache.js";
import { Role } from "@prisma/client";

// Matches CURRICULUM_CATALOG_TAG in src/lib/curriculum-cache.ts (kept local so
// Node --experimental-strip-types CLI tests can import this file directly).
const CURRICULUM_CATALOG_TAG = "curriculum-catalog";

function safeRevalidatePath(path: string) {
  try {
    revalidatePath(path);
  } catch {
    // Gracefully handle execution outside Next.js request scope (e.g. CLI test scripts)
  }
}

function safeInvalidateCurriculumCatalog() {
  try {
    // Immediate expiration (read-your-own-writes) so subsequent requests do not
    // receive stale subjects, chapters, or lessons after admin mutations.
    updateTag(CURRICULUM_CATALOG_TAG);
  } catch {
    // Gracefully handle execution outside Next.js Server Action scope (e.g. CLI test scripts)
  }
}

export interface AdminActionResult<T = unknown> {
  success: boolean;
  message?: string;
  error?: string;
  data?: T;
}

/**
 * Dependency injection options for testing actions in isolation.
 * Strictly ignored in production environments.
 */
export interface AdminActionDeps {
  getCaller?: () => Promise<{ id: string } | null>;
}

/**
 * Verifies that the current caller is authenticated and possesses the ADMIN role in the database.
 * Supports optional test-only dependency injection for CLI test suites.
 */
async function verifyAdminCaller(deps?: AdminActionDeps): Promise<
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

    if (!profile || profile.role !== Role.ADMIN) {
      return {
        authorized: false,
        error: "Forbidden: Administrator privileges required.",
        statusCode: 403,
      };
    }

    return { authorized: true, userId: callerId };
  } catch (error) {
    console.error("verifyAdminCaller unexpected error:", error);
    return { authorized: false, error: "Authentication verification failed.", statusCode: 401 };
  }
}

export interface CreateSubjectInput {
  name: string;
  category: string;
  description: string;
}

/**
 * Creates a new subject in the database with administrator authorization verification.
 */
export async function createSubjectAction(
  input: CreateSubjectInput,
  deps?: AdminActionDeps
): Promise<AdminActionResult<{ subjectId: string }>> {
  try {
    const auth = await verifyAdminCaller(deps);
    if (!auth.authorized) {
      return { success: false, error: auth.error };
    }

    const name = input.name?.trim();
    const category = input.category?.trim();
    const description = input.description?.trim();

    if (!name) {
      return { success: false, error: "Subject name is required." };
    }
    if (!category) {
      return { success: false, error: "Category is required." };
    }

    const existing = await prisma.subject.findUnique({
      where: { name },
    });
    if (existing) {
      return { success: false, error: "A subject with this name already exists." };
    }

    const maxOrderSubject = await prisma.subject.findFirst({
      orderBy: { order: "desc" },
      select: { order: true },
    });
    const nextOrder = (maxOrderSubject?.order || 0) + 1;

    const created = await prisma.subject.create({
      data: {
        name,
        category,
        description: description || "",
        iconName: "BookOpen",
        order: nextOrder,
        isArchived: false,
      },
    });

    safeInvalidateCurriculumCatalog();
    safeRevalidatePath("/admin/subjects");
    safeRevalidatePath("/admin/curriculum");
    safeRevalidatePath("/subjects");

    return {
      success: true,
      message: "Subject created successfully.",
      data: { subjectId: created.id },
    };
  } catch (err: unknown) {
    console.error("createSubjectAction error:", err);
    return { success: false, error: "Failed to create subject in database." };
  }
}

export interface UpdateSubjectInput {
  subjectId: string;
  name: string;
  category: string;
  description?: string;
  order?: number;
}

/**
 * Updates an existing subject's details in the database with administrator authorization verification.
 * Preserves the subject ID and all relational integrity with chapters and lessons.
 */
export async function updateSubjectAction(
  input: UpdateSubjectInput,
  deps?: AdminActionDeps
): Promise<AdminActionResult<{ subjectId: string }>> {
  try {
    const auth = await verifyAdminCaller(deps);
    if (!auth.authorized) {
      return { success: false, error: auth.error };
    }

    const subjectId = input.subjectId?.trim();
    const name = input.name?.trim();
    const category = input.category?.trim();
    const description = input.description?.trim() ?? "";
    const order = typeof input.order === "number" && !isNaN(input.order) ? Math.floor(input.order) : undefined;

    if (!subjectId) {
      return { success: false, error: "Subject ID is required." };
    }
    if (!name || name.length < 2) {
      return { success: false, error: "Subject name must be at least 2 characters long." };
    }
    if (!category || category.length < 2) {
      return { success: false, error: "Category is required." };
    }
    if (order !== undefined && order < 0) {
      return { success: false, error: "Subject order must be a non-negative number." };
    }

    // Check if subject exists
    const existing = await prisma.subject.findUnique({
      where: { id: subjectId },
      select: { id: true, name: true, order: true },
    });

    if (!existing) {
      return { success: false, error: "Subject not found." };
    }

    // Check for duplicate subject name (case-insensitive, excluding current subject)
    const duplicate = await prisma.subject.findFirst({
      where: {
        id: { not: subjectId },
        name: { equals: name, mode: "insensitive" },
      },
      select: { id: true },
    });

    if (duplicate) {
      return { success: false, error: `A subject with the name "${name}" already exists.` };
    }

    const updated = await prisma.subject.update({
      where: { id: subjectId },
      data: {
        name,
        category,
        description,
        ...(order !== undefined ? { order } : {}),
      },
    });

    safeInvalidateCurriculumCatalog();
    safeRevalidatePath("/admin/subjects");
    safeRevalidatePath("/admin/curriculum");
    safeRevalidatePath("/subjects");
    safeRevalidatePath(`/subjects/${subjectId}`);

    return {
      success: true,
      message: `Subject "${updated.name}" updated successfully.`,
      data: { subjectId: updated.id },
    };
  } catch (err: unknown) {
    console.error("updateSubjectAction error:", err);
    return { success: false, error: "Failed to update subject in database." };
  }
}

export interface UpdateUserRoleInput {
  targetUserId: string;
  newRole: "USER" | "ADMIN";
}

/**
 * Updates a user's role with strict administrator authorization verification.
 * Prevents self-demotion and ensuring at least one admin remains in the system.
 */
export async function updateUserRoleAction(
  input: UpdateUserRoleInput,
  deps?: AdminActionDeps
): Promise<AdminActionResult> {
  try {
    const auth = await verifyAdminCaller(deps);
    if (!auth.authorized) {
      return { success: false, error: auth.error };
    }
    const callerUserId = auth.userId;

    const { targetUserId, newRole } = input;

    if (!targetUserId || typeof targetUserId !== "string") {
      return { success: false, error: "Invalid target user ID." };
    }

    if (newRole !== Role.ADMIN && newRole !== Role.USER) {
      return { success: false, error: "Invalid role specified." };
    }

    // Safety rule: Prevent an admin from accidentally demoting their own account
    if (callerUserId === targetUserId && newRole !== Role.ADMIN) {
      return {
        success: false,
        error: "Cannot demote your own account. Another administrator must change your role.",
      };
    }

    // Verify target user exists
    const targetProfile = await prisma.profile.findUnique({
      where: { id: targetUserId },
      select: { id: true, role: true, displayName: true },
    });

    if (!targetProfile) {
      return { success: false, error: "Target user not found." };
    }

    // Safety rule: Prevent demoting the last remaining administrator
    if (targetProfile.role === Role.ADMIN && newRole === Role.USER) {
      const adminCount = await prisma.profile.count({
        where: { role: Role.ADMIN },
      });
      if (adminCount <= 1) {
        return {
          success: false,
          error: "Cannot demote the only remaining administrator on the system.",
        };
      }
    }

    // If role is unchanged
    if (targetProfile.role === newRole) {
      return {
        success: true,
        message: `User is already assigned the ${newRole} role.`,
      };
    }

    await prisma.profile.update({
      where: { id: targetUserId },
      data: { role: newRole },
    });

    safeRevalidatePath("/admin/users");

    return {
      success: true,
      message: `Role for ${targetProfile.displayName || "user"} successfully updated to ${newRole}.`,
    };
  } catch (error) {
    console.error("Error updating user role:", error);
    return {
      success: false,
      error: "An unexpected error occurred while updating the user role.",
    };
  }
}

// ==============================================================================
// CURRICULUM MANAGEMENT SERVER ACTIONS (PHASE G.3.3)
// ==============================================================================

// ------------------------------------------------------------------------------
// Chapter Actions
// ------------------------------------------------------------------------------

export interface CreateChapterInput {
  subjectId: string;
  title: string;
  description?: string;
}

export async function createChapterAction(
  input: CreateChapterInput,
  deps?: AdminActionDeps
): Promise<AdminActionResult<{ chapterId: string }>> {
  const auth = await verifyAdminCaller(deps);
  if (!auth.authorized) {
    return { success: false, error: auth.error };
  }

  const subjectId = input.subjectId?.trim();
  const title = input.title?.trim();
  const description = input.description?.trim() || "";

  if (!subjectId) {
    return { success: false, error: "Subject ID is required." };
  }
  if (!title || title.length < 2) {
    return { success: false, error: "Chapter title must be at least 2 characters long." };
  }

  try {
    const subject = await prisma.subject.findUnique({
      where: { id: subjectId },
      select: { id: true, name: true },
    });

    if (!subject) {
      return { success: false, error: "Parent subject not found." };
    }

    // Case-insensitive duplicate check within same subject
    const existing = await prisma.chapter.findFirst({
      where: {
        subjectId,
        title: { equals: title, mode: "insensitive" },
      },
    });

    if (existing) {
      return {
        success: false,
        error: `A chapter titled "${title}" already exists under ${subject.name}.`,
      };
    }

    const maxOrderChapter = await prisma.chapter.findFirst({
      where: { subjectId },
      orderBy: { order: "desc" },
      select: { order: true },
    });
    const nextOrder = (maxOrderChapter?.order || 0) + 1;

    const chapter = await prisma.chapter.create({
      data: {
        subjectId,
        title,
        description,
        order: nextOrder,
        isArchived: false,
      },
    });

    safeInvalidateCurriculumCatalog();
    safeRevalidatePath("/admin/curriculum");
    safeRevalidatePath("/admin/subjects");
    safeRevalidatePath("/subjects");
    safeRevalidatePath(`/subjects/${subjectId}`);

    return {
      success: true,
      message: `Chapter "${title}" created successfully.`,
      data: { chapterId: chapter.id },
    };
  } catch (error) {
    console.error("createChapterAction error:", error);
    return { success: false, error: "Database error while creating chapter." };
  }
}

export interface UpdateChapterInput {
  chapterId: string;
  title: string;
  description?: string;
}

export async function updateChapterAction(
  input: UpdateChapterInput,
  deps?: AdminActionDeps
): Promise<AdminActionResult> {
  const auth = await verifyAdminCaller(deps);
  if (!auth.authorized) {
    return { success: false, error: auth.error };
  }

  const chapterId = input.chapterId?.trim();
  const title = input.title?.trim();
  const description = input.description?.trim() || "";

  if (!chapterId) {
    return { success: false, error: "Chapter ID is required." };
  }
  if (!title || title.length < 2) {
    return { success: false, error: "Chapter title must be at least 2 characters long." };
  }

  try {
    const existing = await prisma.chapter.findUnique({
      where: { id: chapterId },
      select: { id: true, subjectId: true, title: true },
    });

    if (!existing) {
      return { success: false, error: "Chapter not found." };
    }

    // Case-insensitive duplicate title check excluding current chapter
    const duplicate = await prisma.chapter.findFirst({
      where: {
        subjectId: existing.subjectId,
        id: { not: chapterId },
        title: { equals: title, mode: "insensitive" },
      },
    });

    if (duplicate) {
      return {
        success: false,
        error: `Another chapter with the title "${title}" already exists in this subject.`,
      };
    }

    await prisma.chapter.update({
      where: { id: chapterId },
      data: {
        title,
        description,
      },
    });

    safeInvalidateCurriculumCatalog();
    safeRevalidatePath("/admin/curriculum");
    safeRevalidatePath("/admin/subjects");
    safeRevalidatePath("/subjects");
    safeRevalidatePath(`/subjects/${existing.subjectId}`);

    return { success: true, message: `Chapter updated successfully.` };
  } catch (error) {
    console.error("updateChapterAction error:", error);
    return { success: false, error: "Database error while updating chapter." };
  }
}

export interface ReorderChaptersInput {
  subjectId: string;
  orderedChapterIds: string[];
}

export async function reorderChaptersAction(
  input: ReorderChaptersInput,
  deps?: AdminActionDeps
): Promise<AdminActionResult> {
  const auth = await verifyAdminCaller(deps);
  if (!auth.authorized) {
    return { success: false, error: auth.error };
  }

  const { subjectId, orderedChapterIds } = input;
  if (!subjectId || !Array.isArray(orderedChapterIds) || orderedChapterIds.length === 0) {
    return { success: false, error: "Valid subject ID and chapter order list are required." };
  }

  try {
    // Verify all chapters belong to subjectId
    const chapters = await prisma.chapter.findMany({
      where: {
        id: { in: orderedChapterIds },
        subjectId,
      },
      select: { id: true },
    });

    if (chapters.length !== orderedChapterIds.length) {
      return {
        success: false,
        error: "One or more chapter IDs do not belong to the specified subject.",
      };
    }

    // Apply deterministic ordering inside a single transaction
    await prisma.$transaction(
      orderedChapterIds.map((id, index) =>
        prisma.chapter.update({
          where: { id },
          data: { order: index + 1 },
        })
      )
    );

    safeInvalidateCurriculumCatalog();
    safeRevalidatePath("/admin/curriculum");
    safeRevalidatePath("/subjects");
    safeRevalidatePath(`/subjects/${subjectId}`);

    return { success: true, message: "Chapter order updated successfully." };
  } catch (error) {
    console.error("reorderChaptersAction error:", error);
    return { success: false, error: "Database error while reordering chapters." };
  }
}

export async function archiveChapterAction(
  input: { chapterId: string },
  deps?: AdminActionDeps
): Promise<AdminActionResult> {
  const auth = await verifyAdminCaller(deps);
  if (!auth.authorized) {
    return { success: false, error: auth.error };
  }

  const chapterId = input.chapterId?.trim();
  if (!chapterId) {
    return { success: false, error: "Chapter ID is required." };
  }

  try {
    const chapter = await prisma.chapter.findUnique({
      where: { id: chapterId },
      select: { id: true, title: true, subjectId: true, isArchived: true },
    });

    if (!chapter) {
      return { success: false, error: "Chapter not found." };
    }

    if (chapter.isArchived) {
      return { success: true, message: "Chapter is already archived." };
    }

    // Soft-archive chapter without deleting child lessons
    await prisma.chapter.update({
      where: { id: chapterId },
      data: { isArchived: true },
    });

    safeInvalidateCurriculumCatalog();
    safeRevalidatePath("/admin/curriculum");
    safeRevalidatePath("/admin/subjects");
    safeRevalidatePath("/subjects");
    safeRevalidatePath(`/subjects/${chapter.subjectId}`);

    return {
      success: true,
      message: `Chapter "${chapter.title}" has been archived.`,
    };
  } catch (error) {
    console.error("archiveChapterAction error:", error);
    return { success: false, error: "Database error while archiving chapter." };
  }
}

export async function restoreChapterAction(
  input: { chapterId: string },
  deps?: AdminActionDeps
): Promise<AdminActionResult> {
  const auth = await verifyAdminCaller(deps);
  if (!auth.authorized) {
    return { success: false, error: auth.error };
  }

  const chapterId = input.chapterId?.trim();
  if (!chapterId) {
    return { success: false, error: "Chapter ID is required." };
  }

  try {
    const chapter = await prisma.chapter.findUnique({
      where: { id: chapterId },
      select: { id: true, title: true, subjectId: true, isArchived: true },
    });

    if (!chapter) {
      return { success: false, error: "Chapter not found." };
    }

    if (!chapter.isArchived) {
      return { success: true, message: "Chapter is already active." };
    }

    await prisma.chapter.update({
      where: { id: chapterId },
      data: { isArchived: false },
    });

    safeInvalidateCurriculumCatalog();
    safeRevalidatePath("/admin/curriculum");
    safeRevalidatePath("/admin/subjects");
    safeRevalidatePath("/subjects");
    safeRevalidatePath(`/subjects/${chapter.subjectId}`);

    return {
      success: true,
      message: `Chapter "${chapter.title}" has been restored.`,
    };
  } catch (error) {
    console.error("restoreChapterAction error:", error);
    return { success: false, error: "Database error while restoring chapter." };
  }
}

// ------------------------------------------------------------------------------
// Lesson Actions
// ------------------------------------------------------------------------------

export interface CreateLessonInput {
  chapterId: string;
  title: string;
  durationMinutes: number;
  isLocked?: boolean;
}

export async function createLessonAction(
  input: CreateLessonInput,
  deps?: AdminActionDeps
): Promise<AdminActionResult<{ lessonId: string }>> {
  const auth = await verifyAdminCaller(deps);
  if (!auth.authorized) {
    return { success: false, error: auth.error };
  }

  const chapterId = input.chapterId?.trim();
  const title = input.title?.trim();
  const rawDuration = Number(input.durationMinutes);
  const isLocked = Boolean(input.isLocked);

  if (!chapterId) {
    return { success: false, error: "Chapter ID is required." };
  }
  if (!title || title.length < 2) {
    return { success: false, error: "Lesson title must be at least 2 characters long." };
  }
  if (isNaN(rawDuration) || rawDuration < 1 || rawDuration > 600) {
    return { success: false, error: "Lesson duration must be between 1 and 600 minutes." };
  }
  const durationMinutes = Math.floor(rawDuration);

  try {
    const chapter = await prisma.chapter.findUnique({
      where: { id: chapterId },
      select: { id: true, subjectId: true, title: true },
    });

    if (!chapter) {
      return { success: false, error: "Parent chapter not found." };
    }

    // Case-insensitive duplicate title check within same chapter
    const existing = await prisma.lesson.findFirst({
      where: {
        chapterId,
        title: { equals: title, mode: "insensitive" },
      },
    });

    if (existing) {
      return {
        success: false,
        error: `A lesson titled "${title}" already exists under ${chapter.title}.`,
      };
    }

    const maxOrderLesson = await prisma.lesson.findFirst({
      where: { chapterId },
      orderBy: { order: "desc" },
      select: { order: true },
    });
    const nextOrder = (maxOrderLesson?.order || 0) + 1;

    const lesson = await prisma.lesson.create({
      data: {
        chapterId,
        title,
        durationMinutes,
        order: nextOrder,
        isLocked,
        isArchived: false,
      },
    });

    safeInvalidateCurriculumCatalog();
    safeRevalidatePath("/admin/curriculum");
    safeRevalidatePath("/subjects");
    safeRevalidatePath(`/subjects/${chapter.subjectId}`);

    return {
      success: true,
      message: `Lesson "${title}" created successfully.`,
      data: { lessonId: lesson.id },
    };
  } catch (error) {
    console.error("createLessonAction error:", error);
    return { success: false, error: "Database error while creating lesson." };
  }
}

export interface UpdateLessonInput {
  lessonId: string;
  title: string;
  durationMinutes: number;
  isLocked?: boolean;
}

export async function updateLessonAction(
  input: UpdateLessonInput,
  deps?: AdminActionDeps
): Promise<AdminActionResult> {
  const auth = await verifyAdminCaller(deps);
  if (!auth.authorized) {
    return { success: false, error: auth.error };
  }

  const lessonId = input.lessonId?.trim();
  const title = input.title?.trim();
  const rawDuration = Number(input.durationMinutes);
  const isLocked = typeof input.isLocked === "boolean" ? input.isLocked : undefined;

  if (!lessonId) {
    return { success: false, error: "Lesson ID is required." };
  }
  if (!title || title.length < 2) {
    return { success: false, error: "Lesson title must be at least 2 characters long." };
  }
  if (isNaN(rawDuration) || rawDuration < 1 || rawDuration > 600) {
    return { success: false, error: "Lesson duration must be between 1 and 600 minutes." };
  }
  const durationMinutes = Math.floor(rawDuration);

  try {
    const existing = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        chapter: {
          select: { id: true, subjectId: true },
        },
      },
    });

    if (!existing) {
      return { success: false, error: "Lesson not found." };
    }

    // Case-insensitive duplicate check excluding current lesson
    const duplicate = await prisma.lesson.findFirst({
      where: {
        chapterId: existing.chapterId,
        id: { not: lessonId },
        title: { equals: title, mode: "insensitive" },
      },
    });

    if (duplicate) {
      return {
        success: false,
        error: `Another lesson with the title "${title}" already exists in this chapter.`,
      };
    }

    await prisma.lesson.update({
      where: { id: lessonId },
      data: {
        title,
        durationMinutes,
        ...(isLocked !== undefined ? { isLocked } : {}),
      },
    });

    safeInvalidateCurriculumCatalog();
    safeRevalidatePath("/admin/curriculum");
    safeRevalidatePath("/subjects");
    safeRevalidatePath(`/subjects/${existing.chapter.subjectId}`);

    return { success: true, message: "Lesson updated successfully." };
  } catch (error) {
    console.error("updateLessonAction error:", error);
    return { success: false, error: "Database error while updating lesson." };
  }
}

export interface ReorderLessonsInput {
  chapterId: string;
  orderedLessonIds: string[];
}

export async function reorderLessonsAction(
  input: ReorderLessonsInput,
  deps?: AdminActionDeps
): Promise<AdminActionResult> {
  const auth = await verifyAdminCaller(deps);
  if (!auth.authorized) {
    return { success: false, error: auth.error };
  }

  const { chapterId, orderedLessonIds } = input;
  if (!chapterId || !Array.isArray(orderedLessonIds) || orderedLessonIds.length === 0) {
    return { success: false, error: "Valid chapter ID and lesson order list are required." };
  }

  try {
    const chapter = await prisma.chapter.findUnique({
      where: { id: chapterId },
      select: { id: true, subjectId: true },
    });

    if (!chapter) {
      return { success: false, error: "Chapter not found." };
    }

    const lessons = await prisma.lesson.findMany({
      where: {
        id: { in: orderedLessonIds },
        chapterId,
      },
      select: { id: true },
    });

    if (lessons.length !== orderedLessonIds.length) {
      return {
        success: false,
        error: "One or more lesson IDs do not belong to the specified chapter.",
      };
    }

    await prisma.$transaction(
      orderedLessonIds.map((id, index) =>
        prisma.lesson.update({
          where: { id },
          data: { order: index + 1 },
        })
      )
    );

    safeInvalidateCurriculumCatalog();
    safeRevalidatePath("/admin/curriculum");
    safeRevalidatePath("/subjects");
    safeRevalidatePath(`/subjects/${chapter.subjectId}`);

    return { success: true, message: "Lesson order updated successfully." };
  } catch (error) {
    console.error("reorderLessonsAction error:", error);
    return { success: false, error: "Database error while reordering lessons." };
  }
}

export async function archiveLessonAction(
  input: { lessonId: string },
  deps?: AdminActionDeps
): Promise<AdminActionResult> {
  const auth = await verifyAdminCaller(deps);
  if (!auth.authorized) {
    return { success: false, error: auth.error };
  }

  const lessonId = input.lessonId?.trim();
  if (!lessonId) {
    return { success: false, error: "Lesson ID is required." };
  }

  try {
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        chapter: { select: { subjectId: true } },
      },
    });

    if (!lesson) {
      return { success: false, error: "Lesson not found." };
    }

    if (lesson.isArchived) {
      return { success: true, message: "Lesson is already archived." };
    }

    await prisma.lesson.update({
      where: { id: lessonId },
      data: { isArchived: true },
    });

    safeInvalidateCurriculumCatalog();
    safeRevalidatePath("/admin/curriculum");
    safeRevalidatePath("/subjects");
    safeRevalidatePath(`/subjects/${lesson.chapter.subjectId}`);

    return {
      success: true,
      message: `Lesson "${lesson.title}" has been archived.`,
    };
  } catch (error) {
    console.error("archiveLessonAction error:", error);
    return { success: false, error: "Database error while archiving lesson." };
  }
}

export async function restoreLessonAction(
  input: { lessonId: string },
  deps?: AdminActionDeps
): Promise<AdminActionResult> {
  const auth = await verifyAdminCaller(deps);
  if (!auth.authorized) {
    return { success: false, error: auth.error };
  }

  const lessonId = input.lessonId?.trim();
  if (!lessonId) {
    return { success: false, error: "Lesson ID is required." };
  }

  try {
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        chapter: { select: { subjectId: true } },
      },
    });

    if (!lesson) {
      return { success: false, error: "Lesson not found." };
    }

    if (!lesson.isArchived) {
      return { success: true, message: "Lesson is already active." };
    }

    await prisma.lesson.update({
      where: { id: lessonId },
      data: { isArchived: false },
    });

    safeInvalidateCurriculumCatalog();
    safeRevalidatePath("/admin/curriculum");
    safeRevalidatePath("/subjects");
    safeRevalidatePath(`/subjects/${lesson.chapter.subjectId}`);

    return {
      success: true,
      message: `Lesson "${lesson.title}" has been restored.`,
    };
  } catch (error) {
    console.error("restoreLessonAction error:", error);
    return { success: false, error: "Database error while restoring lesson." };
  }
}

