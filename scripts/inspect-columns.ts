import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const chapterCols = await prisma.$queryRaw<Array<{ column_name: string; data_type: string }>>`
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name = 'chapters'
    ORDER BY ordinal_position;
  `;
  console.log("Columns of 'chapters':");
  console.table(chapterCols);

  const lessonCols = await prisma.$queryRaw<Array<{ column_name: string; data_type: string }>>`
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name = 'lessons'
    ORDER BY ordinal_position;
  `;
  console.log("Columns of 'lessons':");
  console.table(lessonCols);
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
