// routes/discussionRoutes.js
const express = require("express");
const router = express.Router();
const {
  getDiscussions, createDiscussion, getDiscussion,
  updateDiscussion, deleteDiscussion, voteDiscussion,
  joinDiscussion, getStats,
} = require("../controllers/discussionController");
const { protect, optionalAuth } = require("../middleware/authMiddleware");

router.get("/stats", getStats);
router.get("/", optionalAuth, getDiscussions);
router.post("/", protect, createDiscussion);
router.get("/:id", optionalAuth, getDiscussion);
router.put("/:id", protect, updateDiscussion);
router.delete("/:id", protect, deleteDiscussion);
router.post("/:id/vote", protect, voteDiscussion);
router.post("/:id/join", protect, joinDiscussion);

module.exports = router;
