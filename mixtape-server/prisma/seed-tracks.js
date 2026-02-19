const { PrismaClient } = require("@prisma/client");
require("dotenv").config();

const prisma = new PrismaClient();

async function main() {
  const API_KEY = process.env.PIXABAY_KEY;

  if (!API_KEY) {
    console.error("❌ PIXABAY_KEY не знайдено у .env");
    process.exit(1);
  }

  console.log("⏳ Завантажую треки з Pixabay...");

  const url = `https://pixabay.com/api/audio/?key=${API_KEY}&per_page=50`;

  const response = await fetch(url);  // <-- Вбудований fetch
  const data = await response.json();

  if (!data.hits || data.hits.length === 0) {
    console.log("⚠️ Pixabay не повернув жодного треку");
    return;
  }

  for (const track of data.hits) {
    const exists = await prisma.track.findFirst({
      where: { audio_url: track.audio },
    });

    if (exists) {
      console.log(`⏭ Пропускаю дублікат: ${track.name}`);
      continue;
    }

    await prisma.track.create({
      data: {
        title: track.name || "Unknown Title",
        artist: track.user || "Unknown Artist",
        duration: track.duration || 0,
        audio_url: track.audio,
      },
    });

    console.log(`🎵 Додано: ${track.name}`);
  }

  console.log("✅ Seed завершено!");
}

main()
  .catch((err) => {
    console.error("❌ Помилка:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
