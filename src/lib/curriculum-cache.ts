import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";

export const CURRICULUM_CATALOG_TAG = "curriculum-catalog";

export interface CachedCatalogLesson {
  id: string;
  title: string;
  durationMinutes: number;
  order: number;
  isLocked: boolean;
  hasBreakdown: boolean;
}

export interface CachedCatalogChapter {
  id: string;
  title: string;
  description: string;
  order: number;
  lessons: CachedCatalogLesson[];
}

export interface CachedCatalogSubject {
  id: string;
  name: string;
  description: string;
  category: string;
  iconName: string;
  order: number;
  chapters: CachedCatalogChapter[];
}

/**
 * Cached global active curriculum catalog (non-user-specific).
 * Contains only public curriculum structure (subjects, chapters, lessons).
 * Revalidated immediately whenever an ADMIN mutates subjects, chapters, or lessons.
 */
export const getActiveCurriculumCatalog = unstable_cache(
  async (): Promise<CachedCatalogSubject[]> => {
    const subjects = await prisma.subject.findMany({
      where: { isArchived: false },
      orderBy: { order: "asc" },
      select: {
        id: true,
        name: true,
        description: true,
        category: true,
        iconName: true,
        order: true,
        chapters: {
          where: { isArchived: false },
          orderBy: { order: "asc" },
          select: {
            id: true,
            title: true,
            description: true,
            order: true,
            lessons: {
              where: { isArchived: false },
              orderBy: { order: "asc" },
              select: {
                id: true,
                title: true,
                durationMinutes: true,
                order: true,
                isLocked: true,
                breakdownContent: {
                  select: { id: true },
                },
              },
            },
          },
        },
      },
    });

    return subjects.map((s) => ({
      id: s.id,
      name: s.name,
      description: s.description,
      category: s.category,
      iconName: s.iconName,
      order: s.order,
      chapters: s.chapters.map((ch) => ({
        id: ch.id,
        title: ch.title,
        description: ch.description,
        order: ch.order,
        lessons: ch.lessons.map((l) => ({
          id: l.id,
          title: l.title,
          durationMinutes: l.durationMinutes,
          order: l.order,
          isLocked: l.isLocked,
          hasBreakdown: Boolean(l.breakdownContent),
        })),
      })),
    }));
  },
  ["active-curriculum-catalog-v1"],
  {
    tags: [CURRICULUM_CATALOG_TAG],
    revalidate: 3600,
  }
);

/**
 * Retrieves a single active subject and its active chapters/lessons
 * from the cached curriculum catalog without an extra database round-trip.
 */
export async function getActiveSubjectDetail(
  subjectId: string
): Promise<CachedCatalogSubject | null> {
  const catalog = await getActiveCurriculumCatalog();
  return catalog.find((s) => s.id === subjectId) ?? null;
}
