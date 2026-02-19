const express = require("express");
const prisma = require("../lib/prisma");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const raw = req.query.q;
    const q = typeof raw === "string" ? raw.trim().toLowerCase() : "";

    if (q.length < 2) {
      return res.json([]);
    }

    // 1️⃣ Беремо ВСІ кандидати (без take!)
    const [playlistsRaw, tracksRaw] = await Promise.all([
      prisma.playlist.findMany({
        where: {
          is_public: true,
          title: { contains: q },
        },
        select: {
          id: true,
          title: true,
        },
      }),
      prisma.track.findMany({
        where: {
          OR: [
            { title: { contains: q } },
            { artist: { contains: q } },
          ],
        },
        select: {
          id: true,
          title: true,
          artist: true,
        },
      }),
    ]);

    // 2️⃣ Функція ранжування — ТОЧНО як у жанрах
    function rank(title) {
      const t = title.toLowerCase();

      if (t === q) return 0;          // exact
      if (t.startsWith(q)) return 1;  // startsWith
      if (t.includes(q)) return 2;    // contains
      return 3;
    }

    const byRankThenAlpha = (a, b) =>
      a._rank !== b._rank
        ? a._rank - b._rank
        : a.title.localeCompare(b.title);

    // 3️⃣ Плейлисти
    const playlists = playlistsRaw
      .map(p => ({
        id: p.id,
        title: p.title,
        type: "playlist",
        _rank: rank(p.title),
      }))
      .sort(byRankThenAlpha);

    // 4️⃣ Треки
    const tracks = tracksRaw
      .map(t => ({
        id: t.id,
        title: t.title,
        subtitle: t.artist,
        type: "track",
        _rank: rank(t.title),
      }))
      .sort(byRankThenAlpha);

    // 5️⃣ Склеюємо + ЛІМІТ ПІСЛЯ сортування
    const results = [
      ...playlists,
      ...tracks,
    ]
      .slice(0, 10)
      .map(({ _rank, ...rest }) => rest);

    res.json(results);
  } catch (err) {
    console.error("SEARCH ERROR:", err);
    res.status(500).json({ error: "Search failed" });
  }
});

module.exports = router;
