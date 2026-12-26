const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user.js");
const publicUser = (u) => ({
  _id: u._id,
  name: u.name,
  username: u.username,
  email: u.email,
  avatar: u.avatar,
  following: u.following,
});
const token = (u) =>
  jwt.sign(
    { id: u._id },
    process.env.JWT_SECRET || "socialconnect-development-secret",
    { expiresIn: "30d" },
  );
exports.register = async (req, res) => {
  try {
    const { name, username, email, password } = req.body;
    if (!name || !username || !email || !password)
      return res.status(400).json({ message: "Please complete all fields." });
    const exists = await User.findOne({
      $or: [
        { email: email.toLowerCase() },
        { username: username.toLowerCase() },
      ],
    });
    if (exists)
      return res
        .status(409)
        .json({ message: "Email or username is already in use." });
    const user = await User.create({
      name,
      username,
      email,
      password: await bcrypt.hash(password, 12),
    });
    res.status(201).json({ user: publicUser(user), token: token(user) });
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
};
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({
      $or: [
        { email: email?.toLowerCase() },
        { username: email?.toLowerCase() },
      ],
    });
    if (!user || !(await bcrypt.compare(password || "", user.password)))
      return res.status(401).json({ message: "Invalid credentials." });
    res.json({ user: publicUser(user), token: token(user) });
  } catch {
    res.status(400).json({ message: "Unable to sign in." });
  }
};
