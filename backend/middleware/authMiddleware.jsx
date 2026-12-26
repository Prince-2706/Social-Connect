const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token)
    return res.status(401).json({ message: "Authentication required." });
  try {
    req.userId = jwt.verify(
      token,
      process.env.JWT_SECRET || "socialconnect-development-secret",
    ).id;
    next();
  } catch {
    res.status(401).json({ message: "Your session has expired." });
  }
};
