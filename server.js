const express = require("express");
const cors = require("cors");
const app = express();
require("dotenv").config();

app.use(cors());
app.use(express.json());

// 🔗 Routes
const rateRoutes = require("./routes/rates");
app.use("/api/rates", rateRoutes);

// ✅ ใช้ PORT จาก Heroku หรือ fallback เป็น 5770
const PORT = process.env.PORT || 5770;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});