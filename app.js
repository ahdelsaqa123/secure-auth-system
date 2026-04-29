const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth.routes");
const protectedRoutes = require("./routes/protected.routes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api", protectedRoutes);

// ✅ سطر اختبار
app.get("/ping", (req, res) => {
  res.json({ message: "Backend OK ✅" });
});

app.listen(3000, "127.0.0.1", () => {
  console.log("✅ Server running on http://127.0.0.1:3000");
});