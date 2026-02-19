const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const genres = [
  "Pop", "Rock", "Hip Hop", "Rap", "R&B", "Soul", "Jazz", "Blues", "Metal",
  "Heavy Metal", "Hard Rock", "Alternative Rock", "Indie Rock", "Funk",
  "Disco", "Electro", "House", "Techno", "Trance", "EDM", "Dubstep",
  "Drum and Bass", "Reggae", "Ska", "Latin", "K-Pop", "J-Pop", "Country",
  "Classical", "Opera", "Soundtrack", "Instrumental", "Ambient", "Lo-fi",
  "Trap", "Grime", "Gospel", "Folk", "Acoustic", "Chillout", "Synthwave",
  "Retrowave", "Indie Pop", "Alternative Pop", "Punk", "Pop Punk", "Emo",
  "New Wave", "Progressive Rock", "Progressive Metal", "Black Metal",
  "Death Metal", "Nu Metal", "Glam Rock", "Hardcore", "Post-Hardcore",
  "Shoegaze", "Dream Pop", "Chillhop", "Breakbeat", "Electropop",
  "Dance Pop", "Future Bass", "Brostep", "Big Room", "Psytrance",
  "Darkwave", "Industrial", "Vocaloid", "Afrobeat", "Reggaeton",
  "Dancehall", "Cinematic", "Phonk", "Slap House", "Deep House"
];

async function main() {
  for (const name of genres) {
    await prisma.genre.upsert({
      where: { name },
      update: {},
      create: { name }
    });
  }

  console.log("🎉 Genres seeded successfully!");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (err) => {
    console.error(err);
    await prisma.$disconnect();
    process.exit(1);
  });
