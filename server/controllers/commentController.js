// controllers/commentController.js
const Comment = require("../models/Comment");
const Discussion = require("../models/Discussion");

// @desc    Get comments for a discussion
exports.getComments = async (req, res) => {
  try {
    const comments = await Comment.find({
      discussion: req.params.discussionId,
      parentComment: null,
    })
      .populate("author", "username avatar isOnline")
      .populate({ path: "replies", populate: { path: "author", select: "username avatar" } })
      .sort({ createdAt: -1 });

    res.json({ success: true, comments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create comment
exports.createComment = async (req, res) => {
  try {
    const { content, parentComment } = req.body;
    const { discussionId } = req.params;

    const discussion = await Discussion.findById(discussionId);
    if (!discussion) return res.status(404).json({ success: false, message: "Discussion not found" });
    if (discussion.isLocked) return res.status(403).json({ success: false, message: "Discussion is locked" });

    const comment = await Comment.create({
      content,
      author: req.user._id,
      discussion: discussionId,
      parentComment: parentComment || null,
    });

    // If reply, add to parent's replies array
    if (parentComment) {
      await Comment.findByIdAndUpdate(parentComment, { $push: { replies: comment._id } });
    }

    // Increment comment count
    await Discussion.findByIdAndUpdate(discussionId, {
      $inc: { commentCount: 1 },
      lastActivity: new Date(),
    });

    const populated = await comment.populate("author", "username avatar isOnline");
    res.status(201).json({ success: true, comment: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete comment
exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ success: false, message: "Comment not found" });

    if (comment.author.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    await Comment.findByIdAndDelete(req.params.id);
    await Discussion.findByIdAndUpdate(comment.discussion, { $inc: { commentCount: -1 } });

    res.json({ success: true, message: "Comment deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Upvote comment
exports.upvoteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ success: false, message: "Not found" });

    const hasVoted = comment.upvotes.includes(req.user._id);
    if (hasVoted) comment.upvotes.pull(req.user._id);
    else comment.upvotes.push(req.user._id);

    await comment.save({ validateBeforeSave: false });
    res.json({ success: true, upvotes: comment.upvotes.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
