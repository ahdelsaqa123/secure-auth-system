const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth.middleware");
const role = require("../middleware/role.middleware");

router.get("/admin", auth, role("admin"), (req, res) => {
  res.json({ message: "Welcome Admin ✅" });
});

router.get("/manager", auth, role("manager"), (req, res) => {
  res.json({ message: "Welcome Manager ✅" });
});

router.get("/profile", auth, role("user"), (req, res) => {
  res.json({ message: "User Profile ✅" });
});

module.exports = router;