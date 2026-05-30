// routes/userRoutes.js
const express = require("express");
const router = express.Router();
const User = require("../models/User");
const { protect } = require("../middleware/authMiddleware");

// Get user profile
router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password -notifications");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.json({ success: true, user });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

// Update profile
router.put("/profile", protect, async (req, res) => {
  try {
    const { bio, avatar } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, { bio, avatar }, { new: true }).select("-password");
    res.json({ success: true, user });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

// Get notifications
router.get("/notifications/me", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("notifications");
    res.json({ success: true, notifications: user.notifications.reverse() });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

// Mark notification read
router.put("/notifications/read", protect, async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { $set: { "notifications.$[].read": true } });
    res.json({ success: true, message: "Marked all as read" });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

module.exports = router;
