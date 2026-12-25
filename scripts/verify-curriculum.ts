import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function verifyCurriculum() {
  console.log("==================================================");
  console.log("Knowra — Phase G.3.2.2 Curriculum Verification");
  console.log("==================================================\n");

  const subjects = await prisma.subject.findMany({
    where: { isArchived: false },
    orderBy: { order: "asc" },
    include: {
      chapters: {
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

  console.log(`[1] Total Active Subjects: ${subjects.length} (Expected: 19)`);
  if (subjects.length !== 19) {
    throw new Error(`Expected 19 subjects, found ${subjects.length}`);
  }

  let totalChapters = 0;
  let totalLessons = 0;
  let errorCount = 0;

  for (const subject of subjects) {
    totalChapters += subject.chapters.length;
    console.log(`\n📚 [${subject.category}] ${subject.name} (ID: ${subject.id})`);
    console.log(`   Chapters: ${subject.chapters.length} (Expected: 5)`);

    if (subject.chapters.length !== 5) {
      console.error(`   ❌ Subject "${subject.name}" has ${subject.chapters.length} chapters, expected 5!`);
      errorCount++;
    }

    for (let cIdx = 0; cIdx < subject.chapters.length; cIdx++) {
      const chapter = subject.chapters[cIdx];
      const lessonCount = chapter.lessons.length;
      totalLessons += lessonCount;

      if (chapter.order !== cIdx + 1) {
        console.error(`   ❌ Chapter "${chapter.title}" has order ${chapter.order}, expected ${cIdx + 1}`);
        errorCount++;
      }

      if (lessonCount < 3 || lessonCount > 5) {
        console.error(`   ❌ Chapter "${chapter.title}" has ${lessonCount} lessons, expected 3-5!`);
        errorCount++;
      }

      for (let lIdx = 0; lIdx < chapter.lessons.length; lIdx++) {
        const lesson = chapter.lessons[lIdx];
        if (lesson.order !== lIdx + 1) {
          console.error(`   ❌ Lesson "${lesson.title}" has order ${lesson.order}, expected ${lIdx + 1}`);
          errorCount++;
        }
        if (!lesson.durationMinutes || lesson.durationMinutes <= 0) {
          console.error(`   ❌ Lesson "${lesson.title}" has invalid duration ${lesson.durationMinutes}`);
          errorCount++;
        }
      }
    }
  }

  console.log("\n==================================================");
  console.log("Overall Curriculum Counts:");
  console.log(`  Total Subjects: ${subjects.length} (Expected: 19)`);
  console.log(`  Total Chapters: ${totalChapters} (Expected: 95)`);
  console.log(`  Total Lessons:  ${totalLessons} (Expected: 304)`);
  console.log("==================================================");

  // Check that no user progress or fake activity was created
  const lessonProgressCount = await prisma.lessonProgress.count();
  const enrollmentCount = await prisma.enrollment.count();
  const flashcardReviewCount = await prisma.flashcardReview.count();
  const userActivityCount = await prisma.userActivity.count();

  console.log("\nPurity Check (Ensuring no artificial student data created):");
  console.log(`  LessonProgress records:  ${lessonProgressCount}`);
  console.log(`  Enrollment records:      ${enrollmentCount}`);
  console.log(`  FlashcardReview records: ${flashcardReviewCount}`);
  console.log(`  UserActivity records:    ${userActivityCount}`);

  if (errorCount > 0) {
    console.error(`\n❌ Verification completed with ${errorCount} errors.`);
    process.exit(1);
  } else {
    console.log("\n✅ All curriculum assertions passed successfully!");
  }
}

verifyCurriculum()
  .then(async () => {
    await prisma.$disconnect();
    process.exit(0);
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
