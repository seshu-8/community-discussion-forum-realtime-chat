// routes/commentRoutes.js
const express = require("express");
const router = express.Router();
const { getComments, createComment, deleteComment, upvoteComment } = require("../controllers/commentController");
const { protect } = require("../middleware/authMiddleware");

router.get("/:discussionId", getComments);
router.post("/:discussionId", protect, createComment);
router.delete("/:id", protect, deleteComment);
router.post("/:id/upvote", protect, upvoteComment);

module.exports = router;
