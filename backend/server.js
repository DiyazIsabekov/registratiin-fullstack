import express from "express";
import cors from "cors";
import sqlite3 from "sqlite3";
import crypto from "crypto";
import bcrypt from "bcrypt";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:3000"],
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

const db = new sqlite3.Database("./database.sqlite");

// Создание таблиц
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS registrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    address TEXT NOT NULL,
    inn_encrypted TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL
  )`);

  const adminPassword = "admin123"; //
  bcrypt.hash(adminPassword, 10, (err, hash) => {
    if (!err) {
      db.run(
        `INSERT OR IGNORE INTO admins (username, password_hash) VALUES (?, ?)`,
        ["admin", hash]
      );
    }
  });
});

// Шифровка ИНН
function encryptINN(inn) {
  const algorithm = "aes-256-cbc";
  const key = crypto.scryptSync("secret-key", "salt", 32);
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(inn, "utf8", "hex");
  encrypted += cipher.final("hex");
  return iv.toString("hex") + ":" + encrypted;
}

// Расшифровка ИНН
function decryptINN(encryptedINN) {
  const algorithm = "aes-256-cbc";
  const key = crypto.scryptSync("secret-key", "salt", 32);
  const textParts = encryptedINN.split(":");
  const iv = Buffer.from(textParts.shift(), "hex");
  const encryptedText = textParts.join(":");
  const decipher = crypto.createDecipheriv(algorithm, key, iv);
  let decrypted = decipher.update(encryptedText, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}

// Регистрация пользователя
app.post("/api/register", (req, res) => {
  console.log("Получен запрос на регистрацию:", req.body);

  const { fullName, phone, address, inn } = req.body;

  if (!fullName || !phone || !address || !inn) {
    console.log("Отсутствуют обязательные поля");
    return res
      .status(400)
      .json({ error: "Все поля обязательны для заполнения" });
  }

  // Валидация ИНН
  if (!/^\d{14}$/.test(inn)) {
    console.log("Неверный формат ИНН:", inn);
    return res.status(400).json({ error: "ИНН должен содержать 14 цифр" });
  }

  if (!/^\+?[1-9]\d{1,14}$/.test(phone)) {
    console.log("Неверный формат телефона:", phone);
    return res.status(400).json({ error: "Неверный формат телефона" });
  }

  try {
    const encryptedINN = encryptINN(inn);
    console.log("ИНН успешно зашифрован");

    db.run(
      "INSERT INTO registrations (full_name, phone, address, inn_encrypted) VALUES (?, ?, ?, ?)",
      [fullName, phone, address, encryptedINN],
      function (err) {
        if (err) {
          console.error("Ошибка при сохранении в БД:", err);
          return res
            .status(500)
            .json({ error: "Ошибка при сохранении данных" });
        }
        console.log("Регистрация успешно сохранена с ID:", this.lastID);
        res.json({
          message: "Регистрация успешно завершена",
          id: this.lastID,
        });
      }
    );
  } catch (error) {
    console.error("Ошибка при шифровании ИНН:", error);
    return res.status(500).json({ error: "Ошибка при обработке данных" });
  }
});

app.post("/api/admin/login", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res
      .status(400)
      .json({ error: "Имя пользователя и пароль обязательны" });
  }

  db.get(
    "SELECT * FROM admins WHERE username = ?",
    [username],
    (err, admin) => {
      if (err) {
        return res.status(500).json({ error: "Ошибка сервера" });
      }

      if (!admin) {
        return res.status(401).json({ error: "Неверные учетные данные" });
      }

      bcrypt.compare(password, admin.password_hash, (err, result) => {
        if (err) {
          return res.status(500).json({ error: "Ошибка сервера" });
        }

        if (result) {
          res.json({
            message: "Успешная авторизация",
            admin: { id: admin.id, username: admin.username },
          });
        } else {
          res.status(401).json({ error: "Неверные учетные данные" });
        }
      });
    }
  );
});

// Получение всех регистраций (только для админа)
app.get("/api/admin/registrations", (req, res) => {
  db.all(
    "SELECT * FROM registrations ORDER BY created_at DESC",
    (err, rows) => {
      if (err) {
        console.error("Ошибка при получении данных:", err);
        return res.status(500).json({ error: "Ошибка при получении данных" });
      }

      const registrations = rows.map((row) => ({
        ...row,
        inn: decryptINN(row.inn_encrypted),
      }));

      res.json(registrations);
    }
  );
});

app.get("/api/admin/stats", (req, res) => {
  db.get("SELECT COUNT(*) as total FROM registrations", (err, row) => {
    if (err) {
      return res.status(500).json({ error: "Ошибка при получении статистики" });
    }
    res.json({ totalRegistrations: row.total });
  });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
});

process.on("SIGINT", () => {
  db.close((err) => {
    if (err) {
      console.error(err.message);
    }
    console.log("База данных закрыта.");
    process.exit(0);
  });
});
