const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  const token = req.headers.authorization;

  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, "SUPER_SECRET_KEY");
    req.user = decoded; // فيها id و role
    next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
};