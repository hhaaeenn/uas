const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/database");
const router = express.Router();

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Cek jika user sudah ada
    db.query(
      "SELECT id FROM users WHERE email = ? OR username = ?",
      [email, username],
      async (error, results) => {
        if (error) {
          return res
            .status(500)
            .json({ success: false, message: "Database error" });
        }

        if (results.length > 0) {
          return res
            .status(400)
            .json({ success: false, message: "User sudah terdaftar" });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert user baru
        db.query(
          "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
          [username, email, hashedPassword],
          (error, results) => {
            if (error) {
              return res
                .status(500)
                .json({ success: false, message: "Gagal membuat user" });
            }

            const token = jwt.sign(
              { id: results.insertId },
              process.env.JWT_SECRET
            );

            res.status(201).json({
              success: true,
              token,
              user: { id: results.insertId, username, email },
            });
          }
        );
      }
    );
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    db.query(
      "SELECT * FROM users WHERE email = ?",
      [email],
      async (error, results) => {
        if (error) {
          return res
            .status(500)
            .json({ success: false, message: "Database error" });
        }

        if (results.length === 0) {
          return res
            .status(401)
            .json({ success: false, message: "Email atau password salah" });
        }

        const user = results[0];
        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
          return res
            .status(401)
            .json({ success: false, message: "Email atau password salah" });
        }

        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET);

        res.json({
          success: true,
          token,
          user: { id: user.id, username: user.username, email: user.email },
        });
      }
    );
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

module.exports = router;
