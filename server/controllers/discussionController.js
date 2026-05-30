// controllers/discussionController.js
const Discussion = require("../models/Discussion");
const Comment = require("../models/Comment");
const User = require("../models/User");

// @desc    Get all discussions
exports.getDiscussions = async (req, res) => {
  try {
    const { page = 1, limit = 10, category, search, sort = "latest" } = req.query;
    const query = {};

    if (category && category !== "All") query.category = category;
    if (search) query.$text = { $search: search };

    let sortOption = {};
    if (sort === "latest") sortOption = { lastActivity: -1 };
    else if (sort === "popular") sortOption = { views: -1 };
    else if (sort === "top") sortOption = { upvotes: -1 };

    const total = await Discussion.countDocuments(query);
    const discussions = await Discussion.find(query)
      .populate("author", "username avatar isOnline")
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      success: true,
      discussions,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create discussion
exports.createDiscussion = async (req, res) => {
  try {
    const { title, content, category, tags } = req.body;
    const discussion = await Discussion.create({
      title,
      content,
      category: category || "General",
      tags: tags ? tags.split(",").map((t) => t.trim()) : [],
      author: req.user._id,
      members: [req.user._id],
    });

    const populated = await discussion.populate("author", "username avatar");

    // Add notification logic - notify followers (simplified)
    res.status(201).json({ success: true, discussion: populated, message: "Discussion created!" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single discussion
exports.getDiscussion = async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id)
      .populate("author", "username avatar isOnline bio")
      .populate("members", "username avatar isOnline");

    if (!discussion) return res.status(404).json({ success: false, message: "Discussion not found" });

    // Increment views
    discussion.views += 1;
    await discussion.save({ validateBeforeSave: false });

    res.json({ success: true, discussion });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update discussion
exports.updateDiscussion = async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id);
    if (!discussion) return res.status(404).json({ success: false, message: "Discussion not found" });
    if (discussion.author.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized to edit this discussion" });
    }

    const updated = await Discussion.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate("author", "username avatar");

    res.json({ success: true, discussion: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete discussion
exports.deleteDiscussion = async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id);
    if (!discussion) return res.status(404).json({ success: false, message: "Discussion not found" });
    if (discussion.author.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    await Discussion.findByIdAndDelete(req.params.id);
    await Comment.deleteMany({ discussion: req.params.id });
    res.json({ success: true, message: "Discussion deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Upvote/downvote discussion
exports.voteDiscussion = async (req, res) => {
  try {
    const { voteType } = req.body; // 'up' or 'down'
    const discussion = await Discussion.findById(req.params.id);
    if (!discussion) return res.status(404).json({ success: false, message: "Not found" });

    const userId = req.user._id;
    const hasUpvoted = discussion.upvotes.includes(userId);
    const hasDownvoted = discussion.downvotes.includes(userId);

    if (voteType === "up") {
      if (hasUpvoted) discussion.upvotes.pull(userId);
      else { discussion.upvotes.push(userId); discussion.downvotes.pull(userId); }
    } else {
      if (hasDownvoted) discussion.downvotes.pull(userId);
      else { discussion.downvotes.push(userId); discussion.upvotes.pull(userId); }
    }

    await discussion.save({ validateBeforeSave: false });
    res.json({ success: true, upvotes: discussion.upvotes.length, downvotes: discussion.downvotes.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Join discussion room
exports.joinDiscussion = async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id);
    if (!discussion) return res.status(404).json({ success: false, message: "Not found" });

    if (!discussion.members.includes(req.user._id)) {
      discussion.members.push(req.user._id);
      await discussion.save({ validateBeforeSave: false });
    }

    res.json({ success: true, message: "Joined discussion", memberCount: discussion.members.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get stats for dashboard
exports.getStats = async (req, res) => {
  try {
    const totalDiscussions = await Discussion.countDocuments();
    const totalUsers = await User.countDocuments();
    const onlineUsers = await User.countDocuments({ isOnline: true });
    const recentDiscussions = await Discussion.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("author", "username avatar");
    const categories = await Discussion.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.json({
      success: true,
      stats: { totalDiscussions, totalUsers, onlineUsers, recentDiscussions, categories },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
