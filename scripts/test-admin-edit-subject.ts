import { PrismaClient, Role } from "@prisma/client";
// @ts-expect-error Node ESM requires explicit extension under native execution
import { updateSubjectAction } from "../src/actions/admin.ts";

const prisma = new PrismaClient();

async function runEditSubjectTests() {
  console.log("==================================================");
  console.log("KNOWRA — Phase G.3.3 Edit Subject Verification");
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
  const adminProfile = await prisma.profile.findFirst({
    where: { role: Role.ADMIN },
    select: { id: true, email: true },
  });
  const userProfile = await prisma.profile.findFirst({
    where: { role: Role.USER },
    select: { id: true, email: true },
  });

  if (!adminProfile) throw new Error("No ADMIN profile found!");
  if (!userProfile) throw new Error("No USER profile found!");

  console.log(`[Config] Admin test caller: ${adminProfile.email} (${adminProfile.id})`);
  console.log(`[Config] User test caller:  ${userProfile.email} (${userProfile.id})\n`);

  const unauthDeps = { getCaller: async () => null };
  const userDeps = { getCaller: async () => ({ id: userProfile.id }) };
  const adminDeps = { getCaller: async () => ({ id: adminProfile.id }) };

  // 2. Fetch "Web Engineering" subject
  const subject = await prisma.subject.findUnique({
    where: { name: "Web Engineering" },
    include: {
      chapters: {
        orderBy: { order: "asc" },
        include: { lessons: { orderBy: { order: "asc" } } },
      },
    },
  });

  if (!subject) throw new Error("Subject 'Web Engineering' not found in database!");

  const originalName = subject.name;
  const originalCategory = subject.category;
  const originalDescription = subject.description;
  const originalOrder = subject.order;
  const originalChapterCount = subject.chapters.length;
  const originalLessonCount = subject.chapters.reduce(
    (acc: number, ch) => acc + ch.lessons.length,
    0
  );

  console.log(`[Baseline] Target Subject: "${originalName}" (${subject.id})`);
  console.log(`[Baseline] Chapters: ${originalChapterCount}, Lessons: ${originalLessonCount}\n`);

  // ----------------------------------------------------------------------------
  // SECTION 1: Authorization & Security Tests
  // ----------------------------------------------------------------------------
  console.log("--- 1. Authorization Rejection Tests ---");

  // A. Unauthenticated caller
  const unauthRes = await updateSubjectAction(
    {
      subjectId: subject.id,
      name: "Hacked Subject Name",
      category: "Specializations",
    },
    unauthDeps
  );
  assert(
    !unauthRes.success && unauthRes.error?.includes("Unauthorized"),
    "Unauthenticated caller is rejected with 401 Unauthorized"
  );

  // B. USER role caller (non-admin)
  const userRes = await updateSubjectAction(
    {
      subjectId: subject.id,
      name: "Student Modified Name",
      category: "Specializations",
    },
    userDeps
  );
  assert(
    !userRes.success && userRes.error?.includes("Forbidden"),
    "USER role caller is rejected with 403 Forbidden"
  );

  // ----------------------------------------------------------------------------
  // SECTION 2: Input Validation Tests
  // ----------------------------------------------------------------------------
  console.log("\n--- 2. Input Validation Tests ---");

  // Empty name
  const emptyNameRes = await updateSubjectAction(
    {
      subjectId: subject.id,
      name: "   ",
      category: "Specializations",
    },
    adminDeps
  );
  assert(
    !emptyNameRes.success && emptyNameRes.error?.includes("name must be at least 2 characters"),
    "Empty or whitespace subject name is rejected"
  );

  // Empty category
  const emptyCatRes = await updateSubjectAction(
    {
      subjectId: subject.id,
      name: "Valid Subject Name",
      category: " ",
    },
    adminDeps
  );
  assert(
    !emptyCatRes.success && emptyCatRes.error?.includes("Category is required"),
    "Empty or whitespace category is rejected"
  );

  // Non-existent subject ID
  const fakeIdRes = await updateSubjectAction(
    {
      subjectId: "00000000-0000-0000-0000-000000000000",
      name: "Ghost Subject",
      category: "Specializations",
    },
    adminDeps
  );
  assert(
    !fakeIdRes.success && fakeIdRes.error?.includes("Subject not found"),
    "Non-existent subject ID is rejected"
  );

  // ----------------------------------------------------------------------------
  // SECTION 3: Duplicate Name Rejection Tests
  // ----------------------------------------------------------------------------
  console.log("\n--- 3. Duplicate Subject Name Rejection Tests ---");

  // Try updating to "Operating Systems" (an existing subject)
  const dupRes = await updateSubjectAction(
    {
      subjectId: subject.id,
      name: "Operating Systems",
      category: "Specializations",
    },
    adminDeps
  );
  assert(
    !dupRes.success && dupRes.error?.includes("already exists"),
    "Duplicate subject name 'Operating Systems' is rejected"
  );

  // Case-insensitive duplicate check: "operating systems"
  const dupCaseRes = await updateSubjectAction(
    {
      subjectId: subject.id,
      name: "operating systems",
      category: "Specializations",
    },
    adminDeps
  );
  assert(
    !dupCaseRes.success && dupCaseRes.error?.includes("already exists"),
    "Case-insensitive duplicate subject name 'operating systems' is rejected"
  );

  // Self-name edit (updating other fields while keeping same name) should SUCCEED
  const sameNameRes = await updateSubjectAction(
    {
      subjectId: subject.id,
      name: originalName,
      category: originalCategory,
      description: "Updated temporary description testing same name.",
    },
    adminDeps
  );
  assert(
    sameNameRes.success,
    "Editing subject with its own existing name succeeds (idempotent name check)"
  );

  // ----------------------------------------------------------------------------
  // SECTION 4: Functional Edit & Relational Integrity Tests
  // ----------------------------------------------------------------------------
  console.log("\n--- 4. Functional Edit & Relational Integrity Tests ---");

  const testName = "Web Engineering & Full-Stack Systems";
  const testDesc = "Modern full-stack web engineering, microservices, and client-server architecture.";
  const testCategory = "Specializations";
  const testOrder = 25;

  const editRes = await updateSubjectAction(
    {
      subjectId: subject.id,
      name: testName,
      category: testCategory,
      description: testDesc,
      order: testOrder,
    },
    adminDeps
  );
  assert(editRes.success, "ADMIN successfully edits subject fields");

  // Verify persistence directly in PostgreSQL
  const persistedSubject = await prisma.subject.findUnique({
    where: { id: subject.id },
    include: {
      chapters: {
        orderBy: { order: "asc" },
        include: { lessons: { orderBy: { order: "asc" } } },
      },
    },
  });

  assert(
    persistedSubject?.name === testName &&
      persistedSubject?.description === testDesc &&
      persistedSubject?.category === testCategory &&
      persistedSubject?.order === testOrder,
    "Updated fields (name, category, description, order) verified in PostgreSQL"
  );

  // Verify ID preservation
  assert(
    persistedSubject?.id === subject.id,
    "Subject ID is preserved and immutable"
  );

  // Verify all chapter and lesson relationships are 100% intact
  const persistedChapterCount = persistedSubject?.chapters.length ?? 0;
  const persistedLessonCount =
    persistedSubject?.chapters.reduce((acc: number, ch) => acc + ch.lessons.length, 0) ?? 0;

  assert(
    persistedChapterCount === originalChapterCount,
    `All ${originalChapterCount} chapters preserved under edited subject`
  );
  assert(
    persistedLessonCount === originalLessonCount,
    `All ${originalLessonCount} lessons preserved across chapters`
  );

  // ----------------------------------------------------------------------------
  // SECTION 5: Restoration to Baseline State
  // ----------------------------------------------------------------------------
  console.log("\n--- 5. Restoring Baseline Subject State ---");

  const restoreRes = await updateSubjectAction(
    {
      subjectId: subject.id,
      name: originalName,
      category: originalCategory,
      description: originalDescription,
      order: originalOrder,
    },
    adminDeps
  );
  assert(restoreRes.success, "Subject successfully restored to original baseline state");

  const restoredSubject = await prisma.subject.findUnique({
    where: { id: subject.id },
  });
  assert(
    restoredSubject?.name === originalName &&
      restoredSubject?.description === originalDescription &&
      restoredSubject?.category === originalCategory &&
      restoredSubject?.order === originalOrder,
    "Baseline fields verified in PostgreSQL after restoration"
  );

  console.log("\n==========================================");
  console.log(`Edit Subject Test Results:`);
  console.log(`  Passed: ${passed}`);
  console.log(`  Failed: ${failed}`);
  console.log("==========================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runEditSubjectTests()
  .then(async () => {
    await prisma.$disconnect();
    process.exit(0);
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

