const { PrismaClient } = require("@prisma/client");
require("dotenv").config();

const prisma = new PrismaClient();

async function main() {
  const CLIENT_ID = process.env.JAMENDO_CLIENT_ID;

  if (!CLIENT_ID) {
    console.error("❌ JAMENDO_CLIENT_ID не знайдено у .env");
    process.exit(1);
  }

  console.log("⏳ Отримую треки з Jamendo…");

  // Отримуємо 50 треків. Можемо збільшити до 200-500.
  const url = `https://api.jamendo.com/v3.0/tracks/?client_id=${CLIENT_ID}&format=json&limit=50&audioformat=mp32&include=musicinfo`;

  const response = await fetch(url);
  if (!response.ok) {
    console.error("❌ Помилка Jamendo API:", response.status, response.statusText);
    process.exit(1);
  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    console.log("⚠️ Jamendo не повернув треків.");
    return;
  }

  for (const t of data.results) {

    // Jamendo повертає audio-url у полі "audio"
    const audio = t.audio;

    if (!audio) {
      console.log(`⚠️ Пропущено (немає audio URL): ${t.name}`);
      continue;
    }

    // Перевірка дубліката
    const exists = await prisma.track.findFirst({
      where: { audio_url: audio }
    });

    if (exists) {
      console.log(`⏭ Пропускаю (вже існує): ${t.name}`);
      continue;
    }

    await prisma.track.create({
      data: {
        title: t.name || "Unknown title",
        artist: t.artist_name || "Unknown artist",
        duration: (t.duration || 0) * 1000, // конвертація в мілісекунди
        audio_url: audio,
      }
    });

    console.log(`🎵 Додано: ${t.name}`);
  }

  console.log("✅ Імпорт завершено!");
}

main()
  .catch((err) => {
    console.error("❌ Помилка:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
