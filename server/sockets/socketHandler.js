// sockets/socketHandler.js
const jwt = require("jsonwebtoken");
const Message = require("../models/Message");
const User = require("../models/User");

// Track online users per room
const roomUsers = {}; // { roomId: [{ userId, username, avatar, socketId }] }
const userSockets = {}; // { userId: socketId }

const socketHandler = (io) => {
  // Socket auth middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error("Authentication error"));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("-password");
      if (!user) return next(new Error("User not found"));
      socket.user = user;
      next();
    } catch (err) {
      next(new Error("Authentication error"));
    }
  });

  io.on("connection", async (socket) => {
    const user = socket.user;
    console.log(`🟢 ${user.username} connected (${socket.id})`);

    // Update online status
    userSockets[user._id.toString()] = socket.id;
    await User.findByIdAndUpdate(user._id, { isOnline: true });
    io.emit("userOnline", { userId: user._id, username: user.username });

    // ─────────────────────────────────────────────
    // Join a discussion room
    // ─────────────────────────────────────────────
    socket.on("joinRoom", async ({ roomId }) => {
      socket.join(roomId);
      console.log(`📌 ${user.username} joined room: ${roomId}`);

      if (!roomUsers[roomId]) roomUsers[roomId] = [];

      // Remove duplicate and add
      roomUsers[roomId] = roomUsers[roomId].filter((u) => u.userId !== user._id.toString());
      roomUsers[roomId].push({
        userId: user._id.toString(),
        username: user.username,
        avatar: user.avatar,
        socketId: socket.id,
      });

      // Notify room of new user
      io.to(roomId).emit("roomUsers", roomUsers[roomId]);
      socket.to(roomId).emit("userJoined", {
        userId: user._id,
        username: user.username,
        message: `${user.username} joined the discussion`,
      });

      // Send recent messages history
      const messages = await Message.find({ discussion: roomId })
        .populate("sender", "username avatar")
        .sort({ createdAt: -1 })
        .limit(50);
      socket.emit("messageHistory", messages.reverse());
    });

    // ─────────────────────────────────────────────
    // Leave a room
    // ─────────────────────────────────────────────
    socket.on("leaveRoom", ({ roomId }) => {
      socket.leave(roomId);
      if (roomUsers[roomId]) {
        roomUsers[roomId] = roomUsers[roomId].filter((u) => u.userId !== user._id.toString());
        io.to(roomId).emit("roomUsers", roomUsers[roomId]);
      }
      socket.to(roomId).emit("userLeft", { username: user.username, message: `${user.username} left` });
    });

    // ─────────────────────────────────────────────
    // Send message
    // ─────────────────────────────────────────────
    socket.on("sendMessage", async ({ roomId, content }) => {
      if (!content || !content.trim()) return;

      try {
        // Save to DB
        const message = await Message.create({
          content: content.trim(),
          sender: user._id,
          discussion: roomId,
        });

        const populated = await message.populate("sender", "username avatar isOnline");

        // Broadcast to all in room
        io.to(roomId).emit("newMessage", {
          _id: populated._id,
          content: populated.content,
          sender: populated.sender,
          createdAt: populated.createdAt,
          discussion: roomId,
        });
      } catch (err) {
        socket.emit("error", { message: "Failed to send message" });
      }
    });

    // ─────────────────────────────────────────────
    // Typing indicator
    // ─────────────────────────────────────────────
    socket.on("typing", ({ roomId }) => {
      socket.to(roomId).emit("userTyping", { username: user.username, userId: user._id });
    });

    socket.on("stopTyping", ({ roomId }) => {
      socket.to(roomId).emit("userStopTyping", { userId: user._id });
    });

    // ─────────────────────────────────────────────
    // New comment notification (emit to all)
    // ─────────────────────────────────────────────
    socket.on("newCommentNotify", ({ discussionId, discussionTitle, commenterName }) => {
      socket.to(discussionId).emit("commentNotification", {
        message: `${commenterName} commented on "${discussionTitle}"`,
        discussionId,
        timestamp: new Date(),
      });
    });

    // ─────────────────────────────────────────────
    // Disconnect
    // ─────────────────────────────────────────────
    socket.on("disconnect", async () => {
      console.log(`🔴 ${user.username} disconnected`);
      delete userSockets[user._id.toString()];

      // Remove from all rooms
      for (const roomId in roomUsers) {
        if (roomUsers[roomId].some((u) => u.socketId === socket.id)) {
          roomUsers[roomId] = roomUsers[roomId].filter((u) => u.socketId !== socket.id);
          io.to(roomId).emit("roomUsers", roomUsers[roomId]);
        }
      }

      await User.findByIdAndUpdate(user._id, { isOnline: false, lastSeen: new Date() });
      io.emit("userOffline", { userId: user._id });
    });
  });
};

module.exports = socketHandler;
