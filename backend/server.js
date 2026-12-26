require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db.jsx");
const auth = require("./middleware/authMiddleware.jsx");
const posts = require("./routes/postRoutes.jsx");
const { follow } = require("./controllers/postController.jsx");

const app = express();

app.use(cors());
app.use(express.json({ limit: "12mb" }));
app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", require("./routes/authRoutes.jsx"));
app.use("/api/posts", posts);
app.patch("/api/users/:id/follow", auth, follow);
const port = process.env.PORT || 5000;
if (!process.env.MONGO_URI) {
  console.error("MONGO_URI is required in backend/.env");
  process.exit(1);
}
connectDB()
  .then(() => app.listen(port, () => console.log(`API listening on ${port}`)))
  .catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
