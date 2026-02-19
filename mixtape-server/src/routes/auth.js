const express = require("express");
const router = express.Router();
const prisma = require("../lib/prisma");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const auth = require("../middleware/auth");


// ==========================
//        РЕЄСТРАЦІЯ
// ==========================
router.post("/register", async (req, res) => {
  try {
    const { first_name, last_name, email, password } = req.body;

    // прості перевірки
    if (!first_name || !last_name || !email || !password) {
      return res.status(400).json({ error: "Заповніть всі поля" });
    }

    // чи існує користувач?
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: "Користувач з таким email вже існує" });
    }

    // хешування пароля
    const hashedPassword = await bcrypt.hash(password, 10);

    // випадковий seed для аватару
    const avatar_seed = Math.random().toString(36).substring(2, 10);

    // створення користувача
    const user = await prisma.user.create({
      data: {
        first_name,
        last_name,
        email,
        password: hashedPassword,
        avatar_seed
      }
    });

    // повертаємо користувача без пароля
    const safeUser = {
      id: user.id,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      avatar_seed: user.avatar_seed,
      created_at: user.created_at
    };

    res.json({
      message: "Реєстрація успішна",
      user: safeUser
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});


// ==========================
//           ЛОГІН
// ==========================
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Заповніть всі поля" });
    }

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return res.status(400).json({ error: "Невірний email або пароль" });
    }

    // перевірка пароля
    const isValid = await bcrypt.compare(password, user.password);

    if (!isValid) {
      return res.status(400).json({ error: "Невірний email або пароль" });
    }

    // створення JWT
    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const safeUser = {
      id: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      avatar_seed: user.avatar_seed,
      created_at: user.created_at
    };

    res.json({
      message: "Вхід успішний",
      token,
      user: safeUser
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});


// ==========================
//       ПРОФІЛЬ JWT (me)
// ==========================
router.get("/me", auth, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        first_name: true,
        last_name: true,
        avatar_seed: true,
        created_at: true
      }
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

// ==========================
//    ОНОВЛЕННЯ ПРОФІЛЮ
// ==========================
router.patch("/update", auth, async (req, res) => {
  try {
    const { first_name, last_name } = req.body;

    // Перевірка: хоча б одне поле має бути передане
    if (!first_name && !last_name) {
      return res.status(400).json({ error: "Немає даних для оновлення" });
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(first_name && { first_name }),
        ...(last_name && { last_name })
      },
      select: {
        id: true,
        first_name: true,
        last_name: true,
        email: true,
        avatar_seed: true,
        created_at: true
      }
    });

    res.json({
      message: "Профіль успішно оновлено",
      user: updatedUser
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

router.delete("/delete", auth, async (req, res) => {
  try {
    await prisma.user.delete({
      where: { id: req.user.id }
    });

    res.json({ message: "Акаунт успішно видалено" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Помилка сервера" });
  }
});

module.exports = router;
