const bcrypt = require("bcrypt");
const speakeasy = require("speakeasy");
const QRCode = require("qrcode");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

/* ======================
   REGISTER
====================== */
exports.register = async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const secret = speakeasy.generateSecret({
      length: 20,
      name: `SecureAuthSystem (${email})`
    });

    db.query(
      "INSERT INTO users (name, email, password, role, twofa_secret) VALUES (?, ?, ?, ?, ?)",
      [name, email, hashedPassword, role, secret.base32],
      (err) => {
        if (err) {
          console.log(err);
          return res.status(500).json({ message: "Database error" });
        }

        QRCode.toDataURL(secret.otpauth_url, (err, qrCode) => {
          if (err) {
            return res.status(500).json({ message: "QR generation error" });
          }

          res.json({
            message: "User registered successfully",
            qrCode: qrCode
          });
        });
      }
    );
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

/* ======================
   LOGIN
====================== */
exports.login = (req, res) => {
  const { email, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, result) => {
      if (err || result.length === 0) {
        return res.status(401).json({ message: "User not found" });
      }

      const user = result[0];
      const match = await bcrypt.compare(password, user.password);

      if (!match) {
        return res.status(401).json({ message: "Wrong password" });
      }

      res.json({
        message: "Password verified",
        userId: user.id
      });
    }
  );
};

/* ======================
   VERIFY 2FA
====================== */
exports.verify2FA = (req, res) => {
  const { userId, token } = req.body;

  db.query(
    "SELECT * FROM users WHERE id = ?",
    [userId],
    (err, result) => {
      if (err || result.length === 0) {
        return res.status(400).json({ message: "User not found" });
      }

      const user = result[0];

      const verified = speakeasy.totp.verify({
        secret: user.twofa_secret,
        encoding: "base32",
        token: token,
        window: 1
      });

      if (!verified) {
        return res.status(401).json({ message: "Invalid 2FA code" });
      }

      const jwtToken = jwt.sign(
        { id: user.id, role: user.role },
        "SUPER_SECRET_KEY",
        { expiresIn: "1h" }
      );

      res.json({ token: jwtToken });
    }
  );
};