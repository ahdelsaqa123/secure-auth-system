const express = require("express");
const router = express.Router();

const authController = require("../controllers/auth.controller");

/* كل handler هنا لازم يكون function */
router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/verify-2fa", authController.verify2FA);

module.exports = router;
