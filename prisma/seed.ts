import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
