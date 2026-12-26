const Post = require("../models/post.js");
const User = require("../models/user.js");
const populated = (q) =>
  q
    .populate("author", "name username avatar following")
    .populate("likes", "name username avatar")
    .populate("comments.author", "name username avatar")
    .populate("poll.options.votes", "name username");
exports.list = async (req, res) => {
  try {
    const { q = "", sort = "All Posts" } = req.query;
    let filter = {};
    if (q) {
      const users = await User.find({
        $or: [
          { name: { $regex: q, $options: "i" } },
          { username: { $regex: q, $options: "i" } },
        ],
      }).select("_id");
      filter = {
        $or: [
          { text: { $regex: q, $options: "i" } },
          { author: { $in: users } },
        ],
      };
    }
    let query = Post.find(filter);
    if (sort === "Most Liked") query = query.sort({ likes: -1 });
    else if (sort === "Most Commented") query = query.sort({ comments: -1 });
    else query = query.sort({ createdAt: -1 });
    res.json(await populated(query));
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { text = "", image = "", poll } = req.body;
    const pollOptions = poll?.options?.map((option) => option.trim()).filter(Boolean) || [];
    if (poll && (!poll.question?.trim() || pollOptions.length < 2))
      return res.status(400).json({ message: "A poll needs a question and at least two options." });
    if (!text.trim() && !image && !poll)
      return res
        .status(400)
        .json({ message: "A post needs text or an image." });
    const post = await Post.create({
      author: req.userId,
      text,
      image,
      poll: poll ? { question: poll.question, options: pollOptions.map((option) => ({ text: option })), endsAt: poll.endsAt } : undefined,
    });
    res.status(201).json(await populated(Post.findById(post._id)));
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
};

exports.vote = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post?.poll) return res.status(404).json({ message: "Poll not found." });
    if (post.poll.endsAt && post.poll.endsAt < new Date()) return res.status(400).json({ message: "This poll has ended." });
    const option = post.poll.options.id(req.params.optionId);
    if (!option) return res.status(404).json({ message: "Poll option not found." });
    post.poll.options.forEach((item) => { item.votes = item.votes.filter((userId) => userId.toString() !== req.userId); });
    option.votes.push(req.userId);
    await post.save();
    res.json(await populated(Post.findById(post._id)));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.like = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found." });

    const likeIndex = post.likes.findIndex(
      (userId) => userId.toString() === req.userId,
    );

    if (likeIndex === -1) post.likes.push(req.userId);
    else post.likes.splice(likeIndex, 1);

    await post.save();
    res.json(await populated(Post.findById(post._id)));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.comment = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Post not found." });
  if (!req.body.text?.trim())
    return res.status(400).json({ message: "Comment cannot be empty." });
  post.comments.push({ author: req.userId, text: req.body.text });
  await post.save();
  res.status(201).json(await populated(Post.findById(post._id)));
};

exports.follow = async (req, res) => {
  if (req.userId === req.params.id)
    return res.status(400).json({ message: "You cannot follow yourself." });
  const user = await User.findById(req.userId);
  if (!user) return res.status(404).json({ message: "User not found." });
  const i = user.following.findIndex((x) => x.toString() === req.params.id);
  i === -1 ? user.following.push(req.params.id) : user.following.splice(i, 1);
  await user.save();
  res.json({ following: user.following });
};
