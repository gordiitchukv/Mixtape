const express = require("express");
const prisma = require("../lib/prisma");

const router = express.Router();

/**
 * GET /tracks — отримати всі треки
 */
router.get("/", async (req, res) => {
  try {
    const tracks = await prisma.track.findMany({
      orderBy: { title: "asc" }
    });

    res.json({ tracks });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

/**
 * GET /tracks/search?q=...
 * Пошук треків з ранжуванням релевантності
 */
router.get("/search", async (req, res) => {
  try {
    const raw = req.query.q;
    const q = typeof raw === "string" ? raw.trim().toLowerCase() : "";

    if (!q) {
      return res.json({ tracks: [] });
    }

    // 1️⃣ Беремо всіх кандидатів
    const matched = await prisma.track.findMany({
      where: {
        OR: [
          { title: { contains: q } },
          { artist: { contains: q } }
        ]
      },
      select: {
        id: true,
        title: true,
        artist: true,
        duration: true,
      }
    });

    if (!matched.length) {
      return res.json({ tracks: [] });
    }

    // 2️⃣ Кошики релевантності
    const exact = [];
    const starts = [];
    const contains = [];

    for (const t of matched) {
      const title = t.title.toLowerCase();

      if (title === q) {
        exact.push(t);
      } else if (title.startsWith(q)) {
        starts.push(t);
      } else {
        contains.push(t);
      }
    }

    // 3️⃣ Алфавіт усередині
    const byTitle = (a, b) => a.title.localeCompare(b.title);

    exact.sort(byTitle);
    starts.sort(byTitle);
    contains.sort(byTitle);

    // 4️⃣ Склеюємо + обмежуємо
    const tracks = [...exact, ...starts, ...contains].slice(0, 20);

    res.json({ tracks });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});


router.post("/by-ids", async (req, res) => {
  try {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.json({ tracks: [] });
    }

    const tracks = await prisma.track.findMany({
      where: { id: { in: ids } }
    });

    res.json({ tracks });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

/**
 * GET /tracks/:id/playlists
 * Плейлисти, в яких є трек
 */
router.get("/:id/playlists", async (req, res) => {
  try {
    const trackId = req.params.id;

    const playlists = await prisma.playlist.findMany({
      where: {
        is_public: true,
        tracks: {
          some: {
            track_id: trackId,
          },
        },
      },
      select: {
        id: true,
        title: true,
        cover_url: true,
        is_public: true,

        genres: {
          select: {
            genre: {
              select: { name: true },
            },
          },
        },

        tags: {
          select: {
            tag: {
              select: { name: true },
            },
          },
        },

        author: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            avatar_seed: true,
          },
        },

        _count: {
          select: {
            tracks: true,
            liked_by: true,
          },
        },
      },
      orderBy: {
        liked_by: {
          _count: "desc",
        },
      },
    });

    res.json({
  playlists: playlists.map((p) => ({
    id: p.id,
    title: p.title,
    cover_url: p.cover_url,
    is_public: p.is_public,

    tracks_count: p._count.tracks,
    likes_count: p._count.liked_by,

    // 🔥 КЛЮЧОВИЙ ФІКС
    genres: p.genres?.map((g) => g.genre.name) ?? [],
    tags: p.tags?.map((t) => t.tag.name) ?? [],

    author: p.author,
  })),
});
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});



/**
 * GET /tracks/:id — отримати один трек
 * !!! Стоїть ПІСЛЯ пошуку
 */
router.get("/:id", async (req, res) => {
  try {
    const track = await prisma.track.findUnique({
      where: { id: req.params.id }
    });

    if (!track) {
      return res.status(404).json({ error: "Трек не знайдено" });
    }

    res.json({ track });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});





module.exports = router;
