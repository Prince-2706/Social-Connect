const router = require("express").Router();
const auth = require("../middleware/authMiddleware.jsx");
const c = require("../controllers/postController.jsx");
router.get("/", c.list);
router.post("/", auth, c.create);
router.patch("/:id/like", auth, c.like);
router.patch("/:id/poll/:optionId", auth, c.vote);
router.post("/:id/comments", auth, c.comment);
module.exports = router;
