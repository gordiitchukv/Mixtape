// routes/users.js
const express = require("express");
const prisma = require("../lib/prisma");

const router = express.Router();

/* ---------------- GET USER BY ID (PUBLIC) ---------------- */
router.get("/:id", async (req, res) => {
  try {
    const userId = req.params.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        first_name: true,
        last_name: true,
        avatar_seed: true,
        email: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: "Користувача не знайдено" });
    }

    res.json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

/* ---------------- USER PUBLIC PLAYLISTS ---------------- */
router.get("/:id/playlists", async (req, res) => {
  try {
    const userId = req.params.id;

    const playlists = await prisma.playlist.findMany({
      where: {
        author_id: userId,
        is_public: true,
      },
      include: {
        genres: { include: { genre: true } },
        tags: { include: { tag: true } },
        liked_by: true,
        _count: {
          select: { tracks: true },
        },
        author: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            avatar_seed: true,
          },
        },
      },
      orderBy: { created_at: "desc" },
    });

    const normalized = playlists.map(p => ({
      id: p.id,
      title: p.title,
      cover_url: p.cover_url,
      is_public: p.is_public,

      tracks_count: p._count.tracks,
      likes_count: p.liked_by.length,

      genres: p.genres.map(g => g.genre.name),
      tags: p.tags.map(t => t.tag.name),

      author: p.author,
    }));

    res.json({ playlists: normalized });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});


module.exports = router;
