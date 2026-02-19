const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const tags = [
  "chill", "study", "focus", "relax", "sleep", "workout", "running",
  "gaming", "party", "summer", "rainy", "romantic", "sad", "happy",
  "piano", "lofi", "beats", "acoustic", "indie", "energetic",
  "calm", "dark", "motivation", "ambient", "deep", "retro", "vintage"
];

async function main() {
  for (const name of tags) {
    await prisma.tag.upsert({
      where: { name },
      update: {},
      create: { name }
    });
  }

  console.log("🏷️ Tags seeded successfully!");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async err => {
    console.error(err);
    await prisma.$disconnect();
    process.exit(1);
  });
