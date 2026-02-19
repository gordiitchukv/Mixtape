const express = require("express");
const prisma = require("../lib/prisma");
const auth = require("../middleware/auth");

const router = express.Router();

/**
 * GET /profile/stats — статистика профілю
 */
router.get("/stats", auth, async (req, res) => {
  try {
    const userId = req.user.id;

    const [playlistsCount, likedCount, totalTracks] = await Promise.all([
      prisma.playlist.count({
        where: { author_id: userId },
      }),

      prisma.playlistLike.count({
        where: { user_id: userId },
      }),

      prisma.trackInPlaylist.count({
        where: {
          playlist: { author_id: userId },
        },
      }),
    ]);

    res.json({ playlistsCount, likedCount, totalTracks });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

module.exports = router;
