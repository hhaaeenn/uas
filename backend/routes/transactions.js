const express = require("express");
const auth = require("../middleware/auth");
const db = require("../config/database");
const router = express.Router();

// GET semua transaksi user
router.get("/", auth, (req, res) => {
  db.query(
    `SELECT *, DATE_FORMAT(transaction_date, '%Y-%m-%d') as formatted_date 
     FROM transactions 
     WHERE user_id = ? 
     ORDER BY transaction_date DESC, created_at DESC`,
    [req.user.id],
    (error, results) => {
      if (error) {
        return res
          .status(500)
          .json({ success: false, message: "Database error" });
      }
      res.json({ success: true, data: results });
    }
  );
});

// POST transaksi baru
router.post("/", auth, (req, res) => {
  const { amount, type, category, description, transaction_date } = req.body;

  db.query(
    `INSERT INTO transactions (user_id, amount, type, category, description, transaction_date) 
     VALUES (?, ?, ?, ?, ?, ?)`,
    [req.user.id, amount, type, category, description, transaction_date],
    (error, results) => {
      if (error) {
        return res
          .status(500)
          .json({ success: false, message: "Gagal menambah transaksi" });
      }

      // Get the newly created transaction
      db.query(
        `SELECT *, DATE_FORMAT(transaction_date, '%Y-%m-%d') as formatted_date 
         FROM transactions WHERE id = ?`,
        [results.insertId],
        (error, newTransaction) => {
          if (error) {
            return res
              .status(500)
              .json({ success: false, message: "Database error" });
          }
          res.status(201).json({ success: true, data: newTransaction[0] });
        }
      );
    }
  );
});

// PUT update transaksi
router.put("/:id", auth, (req, res) => {
  const { amount, type, category, description, transaction_date } = req.body;

  db.query(
    `UPDATE transactions 
     SET amount = ?, type = ?, category = ?, description = ?, transaction_date = ?, updated_at = CURRENT_TIMESTAMP 
     WHERE id = ? AND user_id = ?`,
    [
      amount,
      type,
      category,
      description,
      transaction_date,
      req.params.id,
      req.user.id,
    ],
    (error, results) => {
      if (error) {
        return res
          .status(500)
          .json({ success: false, message: "Gagal update transaksi" });
      }

      if (results.affectedRows === 0) {
        return res
          .status(404)
          .json({ success: false, message: "Transaksi tidak ditemukan" });
      }

      res.json({ success: true, message: "Transaksi berhasil diupdate" });
    }
  );
});

// DELETE transaksi
router.delete("/:id", auth, (req, res) => {
  db.query(
    "DELETE FROM transactions WHERE id = ? AND user_id = ?",
    [req.params.id, req.user.id],
    (error, results) => {
      if (error) {
        return res
          .status(500)
          .json({ success: false, message: "Gagal menghapus transaksi" });
      }

      if (results.affectedRows === 0) {
        return res
          .status(404)
          .json({ success: false, message: "Transaksi tidak ditemukan" });
      }

      res.json({ success: true, message: "Transaksi berhasil dihapus" });
    }
  );
});

module.exports = router;
