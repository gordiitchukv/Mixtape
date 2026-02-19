const express = require("express");
const prisma = require("../lib/prisma");
const auth = require("../middleware/auth");

const router = express.Router();

/* ---------------- GET ALL TAGS ---------------- */
router.get("/", async (req, res) => {
  try {
    const tags = await prisma.tag.findMany({
      orderBy: { name: "asc" }
    });

    res.json({ tags });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

/* ---------------- SEARCH TAGS ---------------- */
router.get("/search", async (req, res) => {
  try {
    const q = req.query.q?.trim().toLowerCase();

    if (!q || q.length < 1) {
      return res.json({ tags: [] });
    }

    // Отримуємо всі теги, що містять q
    const tags = await prisma.tag.findMany({
      where: {
        name: { contains: q }
      },
      orderBy: { name: "asc" }
    });

    // Робимо гарне сортування вручну
    const exact = [];
    const startsWith = [];
    const contains = [];

    for (const t of tags) {
      const name = t.name.toLowerCase();

      if (name === q) {
        exact.push(t);
      } else if (name.startsWith(q)) {
        startsWith.push(t);
      } else {
        contains.push(t);
      }
    }

    res.json({ tags: [...exact, ...startsWith, ...contains] });

  } catch (err) {
    console.error("Помилка /tags/search:", err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});


/* ---------------- GET TAGS BY IDS ---------------- */
router.post("/by-ids", async (req, res) => {
  try {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.json({ tags: [] });
    }

    const tags = await prisma.tag.findMany({
      where: { id: { in: ids } }
    });

    res.json({ tags });
  } catch (err) {
    console.error("Помилка /tags/by-ids:", err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

/* ---------------- GET TAGS OF PLAYLIST ---------------- */
router.get("/playlists/:playlistId/tags", async (req, res) => {
  try {
    const playlistId = req.params.playlistId;

    const tags = await prisma.playlistTag.findMany({
      where: { playlist_id: playlistId },
      include: { tag: true }
    });

    res.json({ tags });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

/* ---------------- ADD TAG TO PLAYLIST ---------------- */
router.post("/playlists/:playlistId/tags", auth, async (req, res) => {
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

    const tag = await prisma.tag.findUnique({
      where: { id: tag_id }
    });

    if (!tag) {
      return res.status(404).json({ error: "Тег не знайдено" });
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
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

/* ---------------- REMOVE TAG FROM PLAYLIST ---------------- */
router.delete("/playlists/:playlistId/tags/:tagId", auth, async (req, res) => {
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
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

module.exports = router;
