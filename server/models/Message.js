// models/Message.js
const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    content: {
      type: String,
      required: [true, "Message cannot be empty"],
      maxlength: [1000, "Message too long"],
    },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    discussion: { type: mongoose.Schema.Types.ObjectId, ref: "Discussion", required: true },
    type: { type: String, enum: ["text", "system", "image"], default: "text" },
    readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    isEdited: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Message", messageSchema);
