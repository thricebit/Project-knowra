import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const breakdowns = await prisma.breakdownContent.count();
  const concepts = await prisma.concept.count();
  const terms = await prisma.term.count();
  const steps = await prisma.step.count();
  const quizQuestions = await prisma.quizQuestion.count();

  console.log("Current Database Breakdown Counts:", {
    breakdowns,
    concepts,
    terms,
    steps,
    quizQuestions,
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
    process.exit(0);
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

