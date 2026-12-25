import { PrismaClient } from "@prisma/client";
// @ts-expect-error Node ESM requires explicit .ts extension under native type-stripping
import { CSE_CURRICULUM_DATA } from "./cse-curriculum.ts";
// @ts-expect-error Node ESM requires explicit .ts extension under native type-stripping
import { seedEducationalBreakdowns } from "./seed-breakdowns.ts";

const dbUrl = process.env.DATABASE_URL;
const resolvedUrl =
  dbUrl && dbUrl.includes(":6543") && !dbUrl.includes("pgbouncer=true")
    ? `${dbUrl}${dbUrl.includes("?") ? "&" : "?"}pgbouncer=true`
    : dbUrl;

export const prisma = new PrismaClient({
  datasources: resolvedUrl ? { db: { url: resolvedUrl } } : undefined,
});

export interface SubjectSeedItem {
  name: string;
  category: string;
  iconName: string;
  order: number;
  description: string;
}

export const CSE_SUBJECT_CATALOG: SubjectSeedItem[] = [
  // Programming
  {
    name: "Programming Fundamentals",
    category: "Programming",
    iconName: "Code",
    order: 1,
    description:
      "Core concepts of structured programming, control flow, functions, memory management, and algorithmic problem-solving using C/C++.",
  },
  {
    name: "Object-Oriented Programming",
    category: "Programming",
    iconName: "Code",
    order: 2,
    description:
      "Principles of OOP including encapsulation, inheritance, polymorphism, abstraction, design patterns, and modular software architecture in Java/C++.",
  },

  // Algorithms
  {
    name: "Data Structures and Algorithms",
    category: "Algorithms",
    iconName: "Sigma",
    order: 3,
    description:
      "Design and asymptotic analysis of foundational data structures (trees, graphs, heaps, hash tables) and fundamental algorithmic paradigms (divide-and-conquer, greedy, dynamic programming).",
  },

  // Mathematics
  {
    name: "Discrete Mathematics",
    category: "Mathematics",
    iconName: "Calculator",
    order: 4,
    description:
      "Mathematical foundations for computer science: propositional logic, set theory, combinatorics, relations, graph theory, and formal proof techniques.",
  },
  {
    name: "Linear Algebra",
    category: "Mathematics",
    iconName: "Calculator",
    order: 5,
    description:
      "Vector spaces, linear transformations, matrices, determinants, eigenvalues, eigenvectors, and matrix factorizations for computational applications.",
  },
  {
    name: "Probability and Statistics",
    category: "Mathematics",
    iconName: "Calculator",
    order: 6,
    description:
      "Probability spaces, random variables, discrete and continuous distributions, expectation, hypothesis testing, and statistical inference for computing.",
  },

  // Hardware and Systems
  {
    name: "Digital Logic Design",
    category: "Hardware & Systems",
    iconName: "Cpu",
    order: 7,
    description:
      "Boolean algebra, combinational logic minimization, sequential circuits, flip-flops, finite state machines, and hardware description.",
  },
  {
    name: "Computer Organization and Architecture",
    category: "Hardware & Systems",
    iconName: "Cpu",
    order: 8,
    description:
      "Instruction set architecture (ISA), CPU datapath and control unit design, memory hierarchy, cache coherence, pipelining, and I/O subsystems.",
  },
  {
    name: "Operating Systems",
    category: "Hardware & Systems",
    iconName: "Layers",
    order: 9,
    description:
      "Operating system principles: process scheduling, threads and concurrency, memory management, virtual memory, file systems, and deadlocks.",
  },

  // Data and Software
  {
    name: "Database Management Systems",
    category: "Data & Software",
    iconName: "Database",
    order: 10,
    description:
      "Relational database models, SQL, relational algebra, schema normalization, indexing, transaction processing, ACID properties, and concurrency control.",
  },
  {
    name: "Software Engineering",
    category: "Data & Software",
    iconName: "Layers",
    order: 11,
    description:
      "Software engineering methodologies, requirements engineering, architectural design patterns, agile processes, verification, testing, and maintenance.",
  },

  // Computing Theory
  {
    name: "Theory of Computation",
    category: "Computing Theory",
    iconName: "Sigma",
    order: 12,
    description:
      "Automata theory, formal languages, grammars, Turing machines, decidability, computability, and computational complexity classes (P, NP, NP-complete).",
  },
  {
    name: "Compiler Design",
    category: "Computing Theory",
    iconName: "Code",
    order: 13,
    description:
      "Principles of language translation: lexical analysis, parsing techniques, syntax-directed translation, intermediate code generation, and optimization.",
  },

  // Networking
  {
    name: "Computer Networks",
    category: "Networking",
    iconName: "Network",
    order: 14,
    description:
      "Layered network architectures (OSI and TCP/IP), application layer protocols, transport protocols (TCP/UDP), IP routing, and link layer technologies.",
  },
  {
    name: "Distributed Systems",
    category: "Networking",
    iconName: "Network",
    order: 15,
    description:
      "Models of distributed computation, inter-process communication, distributed consensus (Paxos/Raft), logical clocks, fault tolerance, and replication.",
  },

  // Specializations
  {
    name: "Artificial Intelligence",
    category: "Specializations",
    iconName: "Brain",
    order: 16,
    description:
      "Foundational AI techniques: state-space search, heuristic algorithms, game playing, constraint satisfaction, knowledge representation, and reasoning.",
  },
  {
    name: "Machine Learning",
    category: "Specializations",
    iconName: "Cpu",
    order: 17,
    description:
      "Supervised and unsupervised learning, linear models, classification, regression, decision trees, neural networks, loss optimization, and validation.",
  },
  {
    name: "Cybersecurity",
    category: "Specializations",
    iconName: "Lock",
    order: 18,
    description:
      "Core concepts of computer security, cryptographic algorithms, public key infrastructure, access control, network vulnerability assessment, and defensive engineering.",
  },
  {
    name: "Web Engineering",
    category: "Specializations",
    iconName: "Globe",
    order: 19,
    description:
      "Architecture of the World Wide Web, HTTP/HTTPS protocols, modern client-side and server-side frameworks, web security, RESTful web services, and scalability.",
  },
];

export async function seedSubjects() {
  console.log("🌱 [Step 1/2] Seeding undergraduate CSE subject catalog...");

  let insertedCount = 0;
  let updatedCount = 0;

  for (const item of CSE_SUBJECT_CATALOG) {
    const existing = await prisma.subject.findUnique({
      where: { name: item.name },
    });

    if (!existing) {
      await prisma.subject.create({
        data: {
          name: item.name,
          category: item.category,
          iconName: item.iconName,
          order: item.order,
          description: item.description,
          isArchived: false,
        },
      });
      insertedCount++;
    } else {
      // Retain existing archival status and description to preserve admin changes
      await prisma.subject.update({
        where: { id: existing.id },
        data: {
          category: item.category,
          iconName: item.iconName,
          order: item.order,
        },
      });
      updatedCount++;
    }
  }

  const totalInDb = await prisma.subject.count({ where: { isArchived: false } });
  console.log(`   - Subjects inserted: ${insertedCount}, updated/verified: ${updatedCount}, active: ${totalInDb}`);

  return { insertedCount, updatedCount, totalInDb };
}

export async function seedCurriculum() {
  console.log("\n🌱 [Step 2/2] Seeding CSE curriculum structure (chapters & lessons)...");

  let chaptersCreated = 0;
  let chaptersVerified = 0;
  let lessonsCreated = 0;
  let lessonsVerified = 0;

  let subjectIndex = 0;
  for (const subjectCurriculum of CSE_CURRICULUM_DATA) {
    subjectIndex++;
    const subject = await prisma.subject.findUnique({
      where: { name: subjectCurriculum.subjectName },
    });

    if (!subject) {
      console.warn(`   ⚠️ Subject not found: ${subjectCurriculum.subjectName}. Skipping curriculum.`);
      continue;
    }

    console.log(`   [${subjectIndex}/19] Seeding: ${subjectCurriculum.subjectName}...`);

    for (const chData of subjectCurriculum.chapters) {
      // Idempotent chapter resolution by (subjectId, title)
      let chapter = await prisma.chapter.findFirst({
        where: {
          subjectId: subject.id,
          title: chData.title,
        },
      });

      if (!chapter) {
        chapter = await prisma.chapter.create({
          data: {
            subjectId: subject.id,
            title: chData.title,
            description: chData.description,
            order: chData.order,
          },
        });
        chaptersCreated++;
      } else {
        // Sync order idempotently
        chapter = await prisma.chapter.update({
          where: { id: chapter.id },
          data: {
            order: chData.order,
          },
        });
        chaptersVerified++;
      }

      for (const lesData of chData.lessons) {
        // Idempotent lesson resolution by (chapterId, title)
        const lesson = await prisma.lesson.findFirst({
          where: {
            chapterId: chapter.id,
            title: lesData.title,
          },
        });

        if (!lesson) {
          await prisma.lesson.create({
            data: {
              chapterId: chapter.id,
              title: lesData.title,
              durationMinutes: lesData.durationMinutes,
              order: lesData.order,
              isLocked: false,
              isArchived: false,
            },
          });
          lessonsCreated++;
        } else {
          // Sync order and duration idempotently; preserve existing archival and lock state
          await prisma.lesson.update({
            where: { id: lesson.id },
            data: {
              order: lesData.order,
              durationMinutes: lesData.durationMinutes,
            },
          });
          lessonsVerified++;
        }
      }
    }
  }

  const totalChaptersInDb = await prisma.chapter.count();
  const totalLessonsInDb = await prisma.lesson.count({ where: { isArchived: false } });

  console.log(`✅ Curriculum seed complete:`);
  console.log(`   - Chapters created: ${chaptersCreated}, verified/updated: ${chaptersVerified}, total: ${totalChaptersInDb}`);
  console.log(`   - Lessons created: ${lessonsCreated}, verified/updated: ${lessonsVerified}, total: ${totalLessonsInDb}`);

  return {
    chaptersCreated,
    chaptersVerified,
    lessonsCreated,
    lessonsVerified,
    totalChaptersInDb,
    totalLessonsInDb,
  };
}

async function runSeed() {
  await seedSubjects();
  await seedCurriculum();
  await seedEducationalBreakdowns(prisma);
}

const isDirectRun = process.argv[1] && (process.argv[1].endsWith("seed.ts") || process.argv[1].endsWith("seed.js"));

if (isDirectRun) {
  runSeed()
    .then(async () => {
      await prisma.$disconnect();
      process.exit(0);
    })
    .catch(async (e) => {
      console.error("❌ Seed execution failed:", e);
      await prisma.$disconnect();
      process.exit(1);
    });
}
