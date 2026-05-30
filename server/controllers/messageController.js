// controllers/messageController.js
const Message = require("../models/Message");

// @desc    Get messages for a discussion room
exports.getMessages = async (req, res) => {
  try {
    const { discussionId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    const messages = await Message.find({ discussion: discussionId })
      .populate("sender", "username avatar isOnline")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ success: true, messages: messages.reverse() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Save message to DB (called from socket or REST)
exports.saveMessage = async (req, res) => {
  try {
    const { content, discussionId } = req.body;
    const message = await Message.create({
      content,
      sender: req.user._id,
      discussion: discussionId,
    });
    const populated = await message.populate("sender", "username avatar");
    res.status(201).json({ success: true, message: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
