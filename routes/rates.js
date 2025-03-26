const express = require("express");
const router = express.Router();
const db = require("../db/db");
const cloudinary = require("../db/cloudinary");
const multer = require("multer");

// 🔹 multer config
const storage = multer.memoryStorage();
const upload = multer({ storage });

// ✅ POST /api/rates
router.post("/", upload.single("flag"), async (req, res) => {
  const { currency, denom, buying, selling } = req.body;

  try {
    // 🔹 Upload image to Cloudinary
    let flag_url = null;
    if (req.file) {
      const result = await cloudinary.uploader.upload_stream(
        { folder: "flags" },
        (error, result) => {
          if (error) return res.status(500).json({ error: error.message });
          flag_url = result.secure_url;

          // 🔹 Insert into MySQL
          const sql =
            "INSERT INTO exchange_rates (currency, denom, buying, selling, flag_url) VALUES (?, ?, ?, ?, ?)";
          db.query(sql, [currency, denom, buying, selling, flag_url], (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.status(201).json({ message: "✅ เพิ่มเรทสำเร็จ", id: result.insertId });
          });
        }
      );

      // ⚠️ Pipe image buffer to Cloudinary stream
      require("streamifier").createReadStream(req.file.buffer).pipe(result);
    } else {
      return res.status(400).json({ error: "โปรดแนบรูปธงด้วย" });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ GET /api/rates
router.get("/", (req, res) => {
  db.query("SELECT * FROM exchange_rates ORDER BY id DESC", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// ✅ PUT /api/rates/:id
router.put("/:id", upload.single("flag"), async (req, res) => {
    const { currency, denom, buying, selling } = req.body;
    const { id } = req.params;
  
    try {
      let flag_url = null;
  
      // 🔹 ถ้ามีการอัปโหลดรูปใหม่
      if (req.file) {
        const result = await new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            { folder: "flags" },
            (error, result) => {
              if (error) reject(error);
              else resolve(result);
            }
          );
          require("streamifier").createReadStream(req.file.buffer).pipe(stream);
        });
        flag_url = result.secure_url;
      }
  
      // 🔹 สร้างคำสั่ง SQL แบบ dynamic (ถ้าไม่มีการอัปโหลดรูปจะไม่อัปเดตฟิลด์ flag_url)
      const fields = ["currency = ?", "denom = ?", "buying = ?", "selling = ?"];
      const values = [currency, denom, buying, selling];
  
      if (flag_url) {
        fields.push("flag_url = ?");
        values.push(flag_url);
      }
  
      values.push(id); // สำหรับ WHERE id = ?
  
      const sql = `UPDATE exchange_rates SET ${fields.join(", ")} WHERE id = ?`;
  
      db.query(sql, values, (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "✅ อัปเดตเรทสำเร็จ" });
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "เกิดข้อผิดพลาดในการอัปเดต" });
    }
  });

module.exports = router;