const express = require("express");
const auth = require("../middleware/auth");
const db = require("../config/database");
const router = express.Router();

// GET semua target menabung
router.get("/", auth, (req, res) => {
  db.query(
    `SELECT *, DATE_FORMAT(deadline, '%Y-%m-%d') as formatted_deadline 
     FROM savings 
     WHERE user_id = ? 
     ORDER BY created_at DESC`,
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

// POST target menabung baru
router.post("/", auth, (req, res) => {
  const { target_name, target_amount, current_amount, deadline, description } =
    req.body;

  db.query(
    `INSERT INTO savings (user_id, target_name, target_amount, current_amount, deadline, description) 
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      req.user.id,
      target_name,
      target_amount,
      current_amount || 0,
      deadline,
      description,
    ],
    (error, results) => {
      if (error) {
        return res
          .status(500)
          .json({ success: false, message: "Gagal menambah target menabung" });
      }

      // Get the newly created saving
      db.query(
        `SELECT *, DATE_FORMAT(deadline, '%Y-%m-%d') as formatted_deadline 
         FROM savings WHERE id = ?`,
        [results.insertId],
        (error, newSaving) => {
          if (error) {
            return res
              .status(500)
              .json({ success: false, message: "Database error" });
          }
          res.status(201).json({ success: true, data: newSaving[0] });
        }
      );
    }
  );
});

// PUT update target menabung
router.put("/:id", auth, (req, res) => {
  const { target_name, target_amount, current_amount, deadline, description } =
    req.body;

  db.query(
    `UPDATE savings 
     SET target_name = ?, target_amount = ?, current_amount = ?, deadline = ?, description = ?, updated_at = CURRENT_TIMESTAMP 
     WHERE id = ? AND user_id = ?`,
    [
      target_name,
      target_amount,
      current_amount,
      deadline,
      description,
      req.params.id,
      req.user.id,
    ],
    (error, results) => {
      if (error) {
        return res
          .status(500)
          .json({ success: false, message: "Gagal update target menabung" });
      }

      if (results.affectedRows === 0) {
        return res
          .status(404)
          .json({ success: false, message: "Target menabung tidak ditemukan" });
      }

      res.json({ success: true, message: "Target menabung berhasil diupdate" });
    }
  );
});

// DELETE target menabung
router.delete("/:id", auth, (req, res) => {
  db.query(
    "DELETE FROM savings WHERE id = ? AND user_id = ?",
    [req.params.id, req.user.id],
    (error, results) => {
      if (error) {
        return res
          .status(500)
          .json({ success: false, message: "Gagal menghapus target menabung" });
      }

      if (results.affectedRows === 0) {
        return res
          .status(404)
          .json({ success: false, message: "Target menabung tidak ditemukan" });
      }

      res.json({ success: true, message: "Target menabung berhasil dihapus" });
    }
  );
});

module.exports = router;
