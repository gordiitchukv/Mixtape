// src/routes/genres.js
const express = require("express");
const prisma = require("../lib/prisma");
const auth = require("../middleware/auth");

const router = express.Router();

/* ---------------- GET ALL GENRES ---------------- */
router.get("/", async (req, res) => {
  try {
    const genres = await prisma.genre.findMany({
      orderBy: { name: "asc" }
    });

    res.json({ genres });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

/* ---------------- SEARCH GENRES ---------------- */
router.get("/search", async (req, res) => {
  try {
    const raw = req.query.q;
    const q = typeof raw === "string" ? raw.trim().toLowerCase() : "";

    if (!q) {
      return res.json({ genres: [] });
    }

    // 1) Спочатку просто знаходимо всі жанри, де name містить q
    const matched = await prisma.genre.findMany({
      where: {
        name: { contains: q }
      }
    });

    // Якщо нічого не знайшли — одразу порожній масив
    if (!matched.length) {
      return res.json({ genres: [] });
    }

    // 2) Розкладаємо по "кошиках":
    //    - exact: повний збіг
    //    - starts: починається з q
    //    - contains: просто містить q
    const exact = [];
    const starts = [];
    const contains = [];

    for (const g of matched) {
      const name = g.name.toLowerCase();

      if (name === q) {
        exact.push(g);
      } else if (name.startsWith(q)) {
        starts.push(g);
      } else {
        contains.push(g);
      }
    }

    // 3) Всередині кожної групи — алфавіт
    const byName = (a, b) => a.name.localeCompare(b.name);
    exact.sort(byName);
    starts.sort(byName);
    contains.sort(byName);

    // 4) Склеюємо в один список: спочатку ідеальні збіги,
    //    потім “починаються з…”, потім всі інші
    const genres = [...exact, ...starts, ...contains];

    res.json({ genres });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

/* ---------------- NEW: GET GENRES BY IDS ---------------- */
router.post("/by-ids", async (req, res) => {
  try {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.json({ genres: [] });
    }

    const genres = await prisma.genre.findMany({
      where: { id: { in: ids } },
      orderBy: { name: "asc" }
    });

    res.json({ genres });
  } catch (err) {
    console.error("Помилка /genres/by-ids:", err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});



/* ---------------- GET GENRES OF PLAYLIST ---------------- */
router.get("/playlists/:playlistId/genres", async (req, res) => {
  try {
    const playlistId = req.params.playlistId;

    const genres = await prisma.playlistGenre.findMany({
      where: { playlist_id: playlistId },
      include: { genre: true }
    });

    res.json({ genres });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

/* ---------------- ADD GENRE TO PLAYLIST ---------------- */
router.post("/playlists/:playlistId/genres", auth, async (req, res) => {
  try {
    const { playlistId } = req.params;
    const { genre_id } = req.body;

    const playlist = await prisma.playlist.findUnique({
      where: { id: playlistId }
    });

    if (!playlist) {
      return res.status(404).json({ error: "Плейлист не знайдено" });
    }

    if (playlist.author_id !== req.user.id) {
      return res.status(403).json({ error: "Це не ваш плейлист" });
    }

    const genre = await prisma.genre.findUnique({
      where: { id: genre_id }
    });

    if (!genre) {
      return res.status(404).json({ error: "Жанр не знайдено" });
    }

    const exists = await prisma.playlistGenre.findUnique({
      where: {
        playlist_id_genre_id: {
          playlist_id: playlistId,
          genre_id
        }
      }
    });

    if (exists) {
      return res.json({ message: "Жанр вже додано" });
    }

    await prisma.playlistGenre.create({
      data: {
        playlist_id: playlistId,
        genre_id
      }
    });

    res.json({ message: "Жанр додано" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

/* ---------------- REMOVE GENRE FROM PLAYLIST ---------------- */
router.delete("/playlists/:playlistId/genres/:genreId", auth, async (req, res) => {
  try {
    const { playlistId, genreId } = req.params;

    const playlist = await prisma.playlist.findUnique({
      where: { id: playlistId }
    });

    if (!playlist) {
      return res.status(404).json({ error: "Плейлист не знайдено" });
    }

    if (playlist.author_id !== req.user.id) {
      return res.status(403).json({ error: "Це не ваш плейлист" });
    }

    await prisma.playlistGenre.delete({
      where: {
        playlist_id_genre_id: {
          playlist_id: playlistId,
          genre_id: genreId
        }
      }
    });

    res.json({ message: "Жанр видалено" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

module.exports = router;
