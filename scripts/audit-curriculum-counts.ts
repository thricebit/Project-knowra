import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function runAudit() {
  console.log("==================================================");
  console.log("KNOWRA — Phase G.3.2.2 Full Database Integrity Audit");
  console.log("==================================================\n");

  // 1. Subject Counts & Archival Status
  const totalSubjects = await prisma.subject.count();
  const activeSubjects = await prisma.subject.count({ where: { isArchived: false } });
  const archivedSubjects = await prisma.subject.count({ where: { isArchived: true } });

  console.log(`[Subjects] Total: ${totalSubjects}, Active: ${activeSubjects}, Archived: ${archivedSubjects}`);

  // 2. Categories
  const distinctCategories = await prisma.subject.findMany({
    select: { category: true },
    distinct: ["category"],
  });
  console.log(`\n[Categories] Count: ${distinctCategories.length}`);
  distinctCategories.forEach((c, i) => console.log(`   ${i + 1}. ${c.category}`));

  // 3. Chapters
  const totalChapters = await prisma.chapter.count();
  console.log(`\n[Chapters] Total in DB: ${totalChapters}`);

  // 4. Lessons
  const totalLessons = await prisma.lesson.count();
  const activeLessons = await prisma.lesson.count({ where: { isArchived: false } });
  const archivedLessons = await prisma.lesson.count({ where: { isArchived: true } });
  console.log(`[Lessons] Total: ${totalLessons}, Active: ${activeLessons}, Archived: ${archivedLessons}`);

  // 5. Query Full Hierarchy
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

  let totalMinutesCalculated = 0;
  let hasDuplicateChapters = false;
  let hasDuplicateLessons = false;
  let hasNonDeterministicOrdering = false;
  let hasOrphanedChapters = false;
  let hasOrphanedLessons = false;

  console.log("\n--- Detailed Per-Subject Breakdown ---");
  for (let sIdx = 0; sIdx < subjects.length; sIdx++) {
    const s = subjects[sIdx];
    const sMinutes = s.chapters.reduce(
      (acc, c) => acc + c.lessons.reduce((lacc, l) => lacc + l.durationMinutes, 0),
      0
    );
    const sLessonsCount = s.chapters.reduce((acc, c) => acc + c.lessons.length, 0);
    totalMinutesCalculated += sMinutes;

    console.log(
      `${(sIdx + 1).toString().padStart(2)}. [${s.category}] "${s.name}": ${s.chapters.length} ch, ${sLessonsCount} les, ${sMinutes} min`
    );

    if (s.chapters.length !== 5) {
      console.error(`   ❌ Unexpected chapter count: ${s.chapters.length} (expected 5)`);
    }

    // Check chapter uniqueness and ordering
    const chapterTitles = new Set<string>();
    for (let cIdx = 0; cIdx < s.chapters.length; cIdx++) {
      const ch = s.chapters[cIdx];
      if (chapterTitles.has(ch.title)) {
        hasDuplicateChapters = true;
        console.error(`   ❌ Duplicate chapter title "${ch.title}" in subject "${s.name}"`);
      }
      chapterTitles.add(ch.title);

      if (ch.order !== cIdx + 1) {
        hasNonDeterministicOrdering = true;
        console.error(`   ❌ Chapter "${ch.title}" order is ${ch.order}, expected ${cIdx + 1}`);
      }
      if (ch.subjectId !== s.id) {
        hasOrphanedChapters = true;
        console.error(`   ❌ Chapter "${ch.title}" has mismatched subjectId`);
      }

      // Check lessons uniqueness and ordering
      const lessonTitles = new Set<string>();
      for (let lIdx = 0; lIdx < ch.lessons.length; lIdx++) {
        const les = ch.lessons[lIdx];
        if (lessonTitles.has(les.title)) {
          hasDuplicateLessons = true;
          console.error(`   ❌ Duplicate lesson title "${les.title}" in chapter "${ch.title}"`);
        }
        lessonTitles.add(les.title);

        if (les.order !== lIdx + 1) {
          hasNonDeterministicOrdering = true;
          console.error(`   ❌ Lesson "${les.title}" order is ${les.order}, expected ${lIdx + 1}`);
        }
        if (les.chapterId !== ch.id) {
          hasOrphanedLessons = true;
          console.error(`   ❌ Lesson "${les.title}" has mismatched chapterId`);
        }
      }
    }
  }

  console.log("\n==================================================");
  console.log(`TOTAL CALCULATED DURATION: ${totalMinutesCalculated} minutes (${(totalMinutesCalculated / 60).toFixed(2)} hours)`);
  console.log(`Duplicate Chapters: ${hasDuplicateChapters ? "YES (ERROR)" : "NONE (CLEAN)"}`);
  console.log(`Duplicate Lessons: ${hasDuplicateLessons ? "YES (ERROR)" : "NONE (CLEAN)"}`);
  console.log(`Non-deterministic Ordering: ${hasNonDeterministicOrdering ? "YES (ERROR)" : "NONE (CLEAN)"}`);
  console.log(`Orphaned Chapters: ${hasOrphanedChapters ? "YES (ERROR)" : "NONE (CLEAN)"}`);
  console.log(`Orphaned Lessons: ${hasOrphanedLessons ? "YES (ERROR)" : "NONE (CLEAN)"}`);
  console.log("==================================================");
}

runAudit()
  .then(async () => {
    await prisma.$disconnect();
    process.exit(0);
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

