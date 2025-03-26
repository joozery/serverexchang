const express = require("express");
const cors = require("cors");
const app = express();
require("dotenv").config();

app.use(cors());
app.use(express.json());

// 🔗 Routes
const rateRoutes = require("./routes/rates");
app.use("/api/rates", rateRoutes);

app.listen(5770, () => {
  console.log("🚀 Server running at http://localhost:5000");
});