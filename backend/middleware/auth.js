const jwt = require("jsonwebtoken");
const db = require("../config/database");

const auth = (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res
        .status(401)
        .json({ success: false, message: "Token tidak tersedia" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    db.query(
      "SELECT id, username, email FROM users WHERE id = ?",
      [decoded.id],
      (error, results) => {
        if (error || results.length === 0) {
          return res
            .status(401)
            .json({ success: false, message: "Token tidak valid" });
        }

        req.user = results[0];
        next();
      }
    );
  } catch (error) {
    res.status(401).json({ success: false, message: "Token tidak valid" });
  }
};

module.exports = auth;
