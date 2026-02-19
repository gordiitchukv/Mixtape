const express = require("express");
const cors = require("cors");
const path = require("path");

const prisma = require("./lib/prisma");

const authRoutes = require("./routes/auth");
const playlistRoutes = require("./routes/playlists");
const trackRoutes = require("./routes/tracks");
const genreRoutes = require("./routes/genres");
const tagRoutes = require("./routes/tags");
const searchRoutes = require("./routes/search");
const profileRouter = require("./routes/profile");
const usersRouter = require("./routes/users");




const app = express();

/* =========================
   БАЗОВІ НАЛАШТУВАННЯ
========================= */
app.use(cors());
app.use(express.json());

/* =========================
   СТАТИЧНІ ФАЙЛИ (UPLOADS)
   /uploads/...
========================= */
app.use(
  "/uploads",
  express.static(path.join(__dirname, "..", "uploads"))
);

/* =========================
   ТЕСТ ПІДКЛЮЧЕННЯ ДО БД
========================= */
async function testDB() {
  try {
    await prisma.$connect();
    console.log("✅ Connected to MySQL via Prisma!");
  } catch (err) {
    console.error("❌ Database connection error:", err);
  }
}

testDB();

/* =========================
   ТЕСТОВІ МАРШРУТИ
========================= */
app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "Mixtape API is running" });
});

app.get("/users-test", async (req, res) => {
  try {
    const users = await prisma.user.findMany();
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB error" });
  }
});

/* =========================
   API МАРШРУТИ
========================= */
app.use("/auth", authRoutes);
app.use("/playlists", playlistRoutes);
app.use("/tracks", trackRoutes);
app.use("/genres", genreRoutes);
app.use("/tags", tagRoutes);
app.use("/search", searchRoutes);
app.use("/profile", profileRouter)
app.use("/users", usersRouter);

/* =========================
   СТАРТ СЕРВЕРА
========================= */
const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`🚀 Mixtape server listening on http://localhost:${PORT}`);
});
