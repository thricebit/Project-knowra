import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const bcCount = await prisma.breakdownContent.count();
  console.log("BreakdownContent count in DB:", bcCount);

  const enrollmentsCount = await prisma.enrollment.count();
  console.log("Enrollment count in DB:", enrollmentsCount);

  const progressCount = await prisma.lessonProgress.count();
  console.log("LessonProgress count in DB:", progressCount);

  const user1 = await prisma.profile.findFirst({ where: { email: "user1@knowra.com" } });
  console.log("user1 profile:", user1?.id, user1?.email, user1?.role);

  const allUsers = await prisma.profile.findMany({ select: { id: true, email: true, role: true } });
  console.log("Registered profiles:", allUsers);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

