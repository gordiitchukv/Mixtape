const express = require("express");
const prisma = require("../lib/prisma");
const auth = require("../middleware/auth");
const multer = require("multer");
const path = require("path");


const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/covers");
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const name = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, name);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only images allowed"));
    }
    cb(null, true);
  }
});

router.post(
  "/create",
  auth,
  (req, res, next) => {
    const ct = req.headers["content-type"] || "";

    if (ct.includes("multipart/form-data")) {
      upload.single("cover")(req, res, next);
    } else {
      next();
    }
  },
  async (req, res) => {
  try {
    const body = req.body || {};

const {
  title,
  description,
  is_public,
  genres,
  tags,
  tracks
} = body;

const isPublicBool =
  typeof is_public === "boolean"
    ? is_public
    : is_public === "true";

const cover_url = req.file
  ? `/uploads/covers/${req.file.filename}`
  : null;

    if (!title) {
      return res.status(400).json({ error: "Назва плейлиста обов’язкова" });
    }

    let genreIds = [];
let tagIds = [];

if (typeof genres === "string") {
  genreIds = JSON.parse(genres);
} else if (Array.isArray(genres)) {
  genreIds = genres;
}

if (typeof tags === "string") {
  tagIds = JSON.parse(tags);
} else if (Array.isArray(tags)) {
  tagIds = tags;
}
    let trackInputs = [];

if (typeof tracks === "string") {
  trackInputs = JSON.parse(tracks);
} else if (Array.isArray(tracks)) {
  trackInputs = tracks;
}
    const trackIds = trackInputs.map(t => t.id);

    /* --------- VALIDATE GENRES --------- */
    if (genreIds.length > 0) {
      const validGenres = await prisma.genre.findMany({
        where: { id: { in: genreIds } }
      });
      if (validGenres.length !== genreIds.length) {
        return res.status(400).json({ error: "Деякі genre_id не існують" });
      }
    }

    /* --------- VALIDATE TAGS --------- */
    if (tagIds.length > 0) {
      const validTags = await prisma.tag.findMany({
        where: { id: { in: tagIds } }
      });
      if (validTags.length !== tagIds.length) {
        return res.status(400).json({ error: "Деякі tag_id не існують" });
      }
    }

    /* --------- LOAD TRACKS + DURATION --------- */
    let totalDuration = 0;
    let trackObjects = [];

    if (trackIds.length > 0) {
      trackObjects = await prisma.track.findMany({
        where: { id: { in: trackIds } }
      });

      totalDuration = trackObjects.reduce(
        (sum, t) => sum + t.duration,
        0
      );
    }

    const positionById = new Map(
      trackInputs.map(t => [t.id, t.position])
    );

    const playlist = await prisma.playlist.create({
      data: {
        title,
        description,
        cover_url,
        is_public: isPublicBool,
        total_duration_ms: totalDuration,
        author_id: req.user.id,
        genres: { create: genreIds.map(id => ({ genre_id: id }))},
        tags: {create: tagIds.map(id => ({ tag_id: id }))},
        tracks: { create: trackObjects.map(track => ({track_id: track.id,position: positionById.get(track.id) ?? 1}))},
      },
      include: {
        genres: { include: { genre: true } },
        tags: { include: { tag: true } },
        tracks: { include: { track: true }, orderBy: { position: "asc" }},
        liked_by: true,
        author: { select: { id: true, first_name: true, last_name: true, avatar_seed: true } }
      }
    });

    res.json({
      message: "Плейлист створено успішно",
      playlist
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});



router.put(
  "/:id",
  auth,
  (req, res, next) => {
    if (req.headers["content-type"]?.includes("multipart/form-data")) {
      upload.single("cover")(req, res, next);
    } else next();
  },
  async (req, res) => {
    try {
      const playlistId = req.params.id;

      const playlist = await prisma.playlist.findUnique({
        where: { id: playlistId }
      });

      if (!playlist)
        return res.status(404).json({ error: "Не знайдено" });

      if (playlist.author_id !== req.user.id)
        return res.status(403).json({ error: "Не ваш плейлист" });

      const {
        title,
        description,
        is_public,
        genres,
        tags,
        tracks
      } = req.body;

      const genreIds = genres ? JSON.parse(genres) : [];
      const tagIds = tags ? JSON.parse(tags) : [];
      const trackInputs = tracks ? JSON.parse(tracks) : [];

      let totalDuration = 0;

      if (trackInputs.length) {
        const trackObjects = await prisma.track.findMany({
          where: { id: { in: trackInputs.map(t => t.id) } }
        });
        totalDuration = trackObjects.reduce((s, t) => s + t.duration, 0);
      }

      await prisma.playlist.update({
        where: { id: playlistId },
        data: {
          title,
          description,
          is_public: is_public === "true",
          cover_url: req.file
            ? `/uploads/covers/${req.file.filename}`
            : playlist.cover_url,
          total_duration_ms: totalDuration,

          genres: {
            deleteMany: {},
            create: genreIds.map(id => ({ genre_id: id }))
          },

          tags: {
            deleteMany: {},
            create: tagIds.map(id => ({ tag_id: id }))
          },

          tracks: {
            deleteMany: {},
            create: trackInputs.map((t, i) => ({
              track_id: t.id,
              position: i + 1
            }))
          }
        }
      });

      res.json({ message: "Плейлист оновлено" });

    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Помилка сервера" });
    }
  }
);

router.delete("/:id", auth, async (req, res) => {
  try {
    const playlistId = req.params.id;

    const playlist = await prisma.playlist.findUnique({
      where: { id: playlistId },
    });

    if (!playlist) {
      return res.status(404).json({ error: "Плейлист не знайдено" });
    }

    if (playlist.author_id !== req.user.id) {
      return res.status(403).json({ error: "Це не ваш плейлист" });
    }

    await prisma.playlist.delete({
      where: { id: playlistId },
    });

    res.json({ message: "Плейлист видалено" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});


// Отримання списків
router.get("/public", async (req, res) => {
  try {
    const playlists = await prisma.playlist.findMany({
      where: { is_public: true },
      include: {
        genres: { include: { genre: true } },
        tags: { include: { tag: true } },
        liked_by: true,
        _count: {
          select: { tracks: true }
        }
      },
      orderBy: { created_at: "desc" }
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
    }));

    res.json({ playlists: normalized });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});
router.get("/popular", async (req, res) => {
  try {
    const playlists = await prisma.playlist.findMany({
      where: {
        is_public: true,
      },
      include: {
        genres: { include: { genre: true } },
        tags: { include: { tag: true } },
        liked_by: true,
        _count: {
          select: {
            tracks: true,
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
      },
      orderBy: [
        { listens_count: "desc" },
        { liked_by: { _count: "desc" } },
      ],
      take: 8,
    });

    const normalized = playlists.map(p => ({
      id: p.id,
      title: p.title,
      cover_url: p.cover_url,
      is_public: p.is_public,

      tracks_count: p._count.tracks,
      plays_count: p.listens_count,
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
router.get("/new", async (req, res) => {
  try {
    const playlists = await prisma.playlist.findMany({
      where: {
        is_public: true,
      },
      orderBy: {
        created_at: "desc",
      },
      take: 8,

      include: {
        author: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            avatar_seed: true,
          },
        },
        genres: {
          include: { genre: true },
        },
        tags: {
          include: { tag: true },
        },
        liked_by: true,
        _count: {
          select: {
            tracks: true,
          },
        },
      },
    });

    const normalized = playlists.map((p) => ({
      id: p.id,
      title: p.title,
      cover_url: p.cover_url,
      is_public: p.is_public,

      tracks_count: p._count.tracks,
      likes_count: p.liked_by.length,
      plays_count: p.listens_count,

      genres: p.genres.map((g) => g.genre.name),
      tags: p.tags.map((t) => t.tag.name),

      author: p.author,
    }));

    res.json({ playlists: normalized });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

// Пошук
router.get("/search", async (req, res) => {
  try {
    const q = req.query.q;

    if (!q || q.trim().length < 1) {
      return res.json({ playlists: [] });
    }

    const playlists = await prisma.playlist.findMany({
      where: {
        is_public: true,
        title: {
          contains: q,
          mode: "insensitive",
        },
      },
      include: {
        author: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
          },
        },
        _count: {
          select: { tracks: true },
        },
      },
      orderBy: { created_at: "desc" },
      take: 8, // 🔥 щоб автокомпліт не був величезний
    });

    res.json({
      playlists: playlists.map(p => ({
        id: p.id,
        title: p.title,
        author: p.author,
        tracks_count: p._count.tracks,
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

// Приватні (для авторизованого користувача)
router.get("/my", auth, async (req, res) => {
  try {
    const playlists = await prisma.playlist.findMany({
      where: { author_id: req.user.id },
      include: {
        genres: { include: { genre: true } },
        tags: { include: { tag: true } },
        liked_by: true,
        _count: {
          select: { tracks: true,}
        }
      },
      orderBy: { created_at: "desc" }
    });

    const normalized = playlists.map(p => ({
      id: p.id,
      title: p.title,
      cover_url: p.cover_url,
      is_public: p.is_public,

      tracks_count: p._count.tracks,
      likes_count: p.liked_by.length,
      plays_count: p.listens_count,

      genres: p.genres.map(g => g.genre.name),
      tags: p.tags.map(t => t.tag.name),
    }));

    res.json({ playlists: normalized });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});
router.get("/me/recently-played", auth, async (req, res) => {
  try {
    const userId = req.user.id;

    const plays = await prisma.playlistPlay.findMany({
      where: { user_id: userId },
      orderBy: { played_at: "desc" },
      take: 20,
      include: {
        playlist: {
          include: {
            genres: { include: { genre: true } },
            tags: { include: { tag: true } },
            liked_by: true,
            _count: {
          select: {
            tracks: true,
          },
        },
            author: {
              select: {
                id: true,
                first_name: true,
                last_name: true,
                avatar_seed: true
              }
            }
          }
        }
      }
    });

    // 🔥 прибираємо дублікати плейлистів (залишаємо останній)
    const seen = new Set();
    const playlists = [];

    for (const p of plays) {
      if (seen.has(p.playlist.id)) continue;
      seen.add(p.playlist.id);

      playlists.push({
        id: p.playlist.id,
        title: p.playlist.title,
        cover_url: p.playlist.cover_url,
        is_public: p.playlist.is_public,

        tracks_count: p.playlist._count.tracks,
        likes_count: p.playlist.liked_by.length,
        plays_count: p.playlist.listens_count,

        genres: p.playlist.genres.map(g => g.genre.name),
        tags: p.playlist.tags.map(t => t.tag.name),

        author: p.playlist.author
      });
    }

    res.json({ playlists });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});
router.get("/liked", auth, async (req, res) => {
  try {
    const userId = req.user.id;

    const playlists = await prisma.playlist.findMany({
      where: {
        liked_by: {
          some: {
            user_id: userId,
          },
        },
      },
      include: {
        author: {
          select: { id: true, first_name: true, last_name: true, avatar_seed: true }
        },
        genres: { include: { genre: true } },
        tags: { include: { tag: true } },
        liked_by: true,
        _count: {
          select: { tracks: true, },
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
      plays_count: p.listens_count,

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

// Операції з конкретним плейлистом
router.get("/:id", async (req, res) => {
  try {
    const playlistId = req.params.id;

    const playlist = await prisma.playlist.findUnique({
      where: { id: playlistId },
      include: {
        author: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            avatar_seed: true,
          },
        },
        genres: { include: { genre: true } },
        tracks: { include: { track: true }, orderBy: { position: "asc" } },
        tags: { include: { tag: true } },
        liked_by: true,
        _count: {
          select: { tracks: true, },
        },
      },
    });

    if (!playlist)
      return res.status(404).json({ error: "Плейлист не знайдено" });

    res.json({
      ...playlist,
      likes_count: playlist.liked_by.length,
      plays_count: playlist.listens_count,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});
router.get("/:id/edit", auth, async (req, res) => {
  const playlist = await prisma.playlist.findUnique({
    where: { id: req.params.id },
    include: {
      genres: true,
      tags: true,
      tracks: { include: { track: true }, orderBy: { position: "asc" } },
    }
  });

  if (!playlist) {
    return res.status(404).json({ error: "Не знайдено" });
  }

  if (playlist.author_id !== req.user.id) {
    return res.status(403).json({ error: "Не ваш плейлист" });
  }

  res.json({
    title: playlist.title,
    description: playlist.description,
    is_public: playlist.is_public,
    cover_url: playlist.cover_url,

    // 🔥 ID, а не name
    genres: playlist.genres.map(g => g.genre_id),
    tags: playlist.tags.map(t => t.tag_id),

    tracks: playlist.tracks.map(t => ({
      id: t.track_id,
      position: t.position,
      track: t.track,
    })),
  });
});

router.post("/:id/play", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const playlistId = req.params.id;

    const playlist = await prisma.playlist.findUnique({
      where: { id: playlistId },
      select: { id: true, is_public: true, author_id: true }
    });

    if (!playlist) {
      return res.status(404).json({ error: "Плейлист не знайдено" });
    }

    // приватний плейлист може запускати тільки автор
    if (!playlist.is_public && playlist.author_id !== userId) {
      return res.status(403).json({ error: "Доступ заборонено" });
    }

    await prisma.$transaction(async (tx) => {
      /* 1️⃣ додаємо новий play */
      await tx.playlistPlay.create({
        data: {
          user_id: userId,
          playlist_id: playlistId
        }
      });

    await tx.playlist.update({
      where: { id: playlistId },
        data: {
          listens_count: { increment: 1 }
        }
      });

      /* 2️⃣ рахуємо скільки всього plays */
      const count = await tx.playlistPlay.count({
        where: { user_id: userId }
      });

      /* 3️⃣ якщо більше 10 — видаляємо найстаріші */
      if (count > 10) {
        const toDelete = await tx.playlistPlay.findMany({
          where: { user_id: userId },
          orderBy: { played_at: "asc" },
          take: count - 10
        });

        await tx.playlistPlay.deleteMany({
          where: {
            OR: toDelete.map(p => ({
              user_id: p.user_id,
              playlist_id: p.playlist_id,
              played_at: p.played_at
            }))
          }
        });
      }
    });

    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

router.post("/:id/like", auth, async (req, res) => {
  try {
    const playlistId = req.params.id;

    const playlist = await prisma.playlist.findUnique({ where: { id: playlistId } });
    if (!playlist) return res.status(404).json({ error: "Плейлист не знайдено" });

    const existing = await prisma.playlistLike.findUnique({
      where: {
        user_id_playlist_id: {
          user_id: req.user.id,
          playlist_id: playlistId
        }
      }
    });

    if (existing) return res.status(400).json({ error: "Ви вже лайкнули" });

    await prisma.playlistLike.create({
      data: { playlist_id: playlistId, user_id: req.user.id }
    });

    res.json({ message: "Лайк додано" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

router.delete("/:id/like", auth, async (req, res) => {
  try {
    const playlistId = req.params.id;

    const existing = await prisma.playlistLike.findUnique({
      where: {
        user_id_playlist_id: {
          user_id: req.user.id,
          playlist_id: playlistId
        }
      }
    });

    if (!existing)
      return res.status(400).json({ error: "Ви ще не лайкали" });

    await prisma.playlistLike.delete({
      where: { user_id_playlist_id: { user_id: req.user.id, playlist_id: playlistId } }
    });

    res.json({ message: "Лайк видалено" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

router.get("/:id/liked", auth, async (req, res) => {
  const { id } = req.params;

  const like = await prisma.playlistLike.findUnique({
    where: {
      user_id_playlist_id: {
        user_id: req.user.id,
        playlist_id: id,
      },
    },
  });

  res.json({ liked: Boolean(like) });
});

router.post("/:id/tracks/add", auth, async (req, res) => {
  try {
    const playlistId = req.params.id;
    const { track_id } = req.body;

    if (!track_id)
      return res.status(400).json({ error: "Потрібен track_id" });

    const playlist = await prisma.playlist.findUnique({ where: { id: playlistId } });
    if (!playlist)
      return res.status(404).json({ error: "Плейлист не знайдено" });

    if (playlist.author_id !== req.user.id)
      return res.status(403).json({ error: "Це не ваш плейлист" });

    const track = await prisma.track.findUnique({ where: { id: track_id } });
    if (!track)
      return res.status(404).json({ error: "Трек не знайдено" });

    const exists = await prisma.trackInPlaylist.findUnique({
      where: { playlist_id_track_id: { playlist_id: playlistId, track_id } }
    });
    if (exists)
      return res.status(400).json({ error: "Трек вже є" });

    const count = await prisma.trackInPlaylist.count({
      where: { playlist_id: playlistId }
    });

    await prisma.trackInPlaylist.create({
      data: {
        playlist_id: playlistId,
        track_id,
        position: count + 1
      }
    });

    res.json({ message: "Трек додано", track_id, position: count + 1 });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

router.delete("/:playlistId/tracks/:trackId", auth, async (req, res) => {
  try {
    const { playlistId, trackId } = req.params;

    const playlist = await prisma.playlist.findUnique({ where: { id: playlistId } });
    if (!playlist)
      return res.status(404).json({ error: "Плейлист не знайдено" });

    if (playlist.author_id !== req.user.id)
      return res.status(403).json({ error: "Це не ваш плейлист" });

    await prisma.trackInPlaylist.delete({
      where: { playlist_id_track_id: { playlist_id: playlistId, track_id: trackId } }
    });

    const tracks = await prisma.trackInPlaylist.findMany({
      where: { playlist_id: playlistId },
      orderBy: { position: "asc" }
    });

    for (let i = 0; i < tracks.length; i++) {
      await prisma.trackInPlaylist.update({
        where: {
          playlist_id_track_id: {
            playlist_id: playlistId,
            track_id: tracks[i].track_id
          }
        },
        data: { position: i + 1 }
      });
    }

    res.json({ message: "Трек видалено та позиції оновлено" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

router.put("/:playlistId/reorder", auth, async (req, res) => {
  try {
    const { playlistId } = req.params;
    const { tracks } = req.body;

    if (!Array.isArray(tracks))
      return res.status(400).json({ error: "tracks має бути масивом" });

    const playlist = await prisma.playlist.findUnique({ where: { id: playlistId } });
    if (!playlist)
      return res.status(404).json({ error: "Плейлист не знайдено" });

    if (playlist.author_id !== req.user.id)
      return res.status(403).json({ error: "Це не ваш плейлист" });

    const existingTracks = await prisma.trackInPlaylist.findMany({
      where: { playlist_id: playlistId }
    });

    const allowedIds = existingTracks.map(t => t.track_id);

    for (const t of tracks) {
      if (!allowedIds.includes(t.track_id)) {
        return res.status(400).json({ error: "Некоректний track_id" });
      }
    }

    for (const t of tracks) {
      await prisma.trackInPlaylist.update({
        where: {
          playlist_id_track_id: {
            playlist_id: playlistId,
            track_id: t.track_id
          }
        },
        data: { position: t.position }
      });
    }

    res.json({ message: "Порядок треків оновлено" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

router.post("/:playlistId/tags/add", auth, async (req, res) => {
  try {
    const { playlistId } = req.params;
    const { tag_id } = req.body;

    const playlist = await prisma.playlist.findUnique({
      where: { id: playlistId }
    });

    if (!playlist) {
      return res.status(404).json({ error: "Плейлист не знайдено" });
    }

    if (playlist.author_id !== req.user.id) {
      return res.status(403).json({ error: "Це не ваш плейлист" });
    }

    const exists = await prisma.playlistTag.findUnique({
      where: {
        playlist_id_tag_id: {
          playlist_id: playlistId,
          tag_id
        }
      }
    });

    if (exists) {
      return res.json({ message: "Тег вже додано" });
    }

    await prisma.playlistTag.create({
      data: {
        playlist_id: playlistId,
        tag_id
      }
    });

    res.json({ message: "Тег додано" });

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

router.delete("/:playlistId/tags/:tagId", auth, async (req, res) => {
  try {
    const { playlistId, tagId } = req.params;

    const playlist = await prisma.playlist.findUnique({
      where: { id: playlistId }
    });

    if (!playlist) {
      return res.status(404).json({ error: "Плейлист не знайдено" });
    }

    if (playlist.author_id !== req.user.id) {
      return res.status(403).json({ error: "Це не ваш плейлист" });
    }

    await prisma.playlistTag.delete({
      where: {
        playlist_id_tag_id: {
          playlist_id: playlistId,
          tag_id: tagId
        }
      }
    });

    res.json({ message: "Тег видалено" });

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

module.exports = router;
