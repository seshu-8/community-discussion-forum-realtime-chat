// config/seed.js - Sample data for testing
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const mongoose = require("mongoose");
const User = require("../models/User");
const Discussion = require("../models/Discussion");
const Comment = require("../models/Comment");

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB for seeding...");

  // Clear existing
  await User.deleteMany({});
  await Discussion.deleteMany({});
  await Comment.deleteMany({});

  // Create users
  const users = await User.create([
    { username: "alice_dev", email: "alice@forum.com", password: "password123", bio: "Full-stack developer. React & Node.js enthusiast.", role: "admin" },
    { username: "bob_coder", email: "bob@forum.com", password: "password123", bio: "Backend developer. Loves MongoDB and Express." },
    { username: "charlie_ui", email: "charlie@forum.com", password: "password123", bio: "Frontend designer. Tailwind CSS lover." },
    { username: "diana_ml", email: "diana@forum.com", password: "password123", bio: "ML engineer exploring full-stack development." },
    { username: "ethan_ops", email: "ethan@forum.com", password: "password123", bio: "DevOps & cloud enthusiast." },
  ]);

  console.log("✅ Users created:", users.map((u) => u.username));

  // Create discussions
  const discussions = await Discussion.create([
    {
      title: "How to master MERN Stack in 2024?",
      content: "I've been learning web development for 6 months. What's the best roadmap to become a MERN stack developer? Any tips on project ideas?",
      author: users[0]._id,
      category: "Technology",
      tags: ["mern", "react", "nodejs", "mongodb"],
      members: [users[0]._id, users[1]._id, users[2]._id],
      upvotes: [users[1]._id, users[2]._id, users[3]._id],
      views: 245,
    },
    {
      title: "Socket.IO vs WebSockets - Which to use?",
      content: "I'm building a real-time chat app and wondering whether to use raw WebSockets or Socket.IO. What are the trade-offs?",
      author: users[1]._id,
      category: "Technology",
      tags: ["socket.io", "websocket", "realtime", "nodejs"],
      members: [users[0]._id, users[1]._id, users[4]._id],
      upvotes: [users[0]._id, users[2]._id],
      views: 189,
    },
    {
      title: "Best practices for JWT authentication in Node.js",
      content: "Looking for advice on implementing secure JWT auth. How to handle refresh tokens, token expiry, and storage on the client side?",
      author: users[2]._id,
      category: "Technology",
      tags: ["jwt", "authentication", "security", "nodejs"],
      members: [users[0]._id, users[1]._id, users[2]._id, users[3]._id],
      upvotes: [users[0]._id, users[1]._id, users[3]._id, users[4]._id],
      views: 312,
    },
    {
      title: "Getting started with Tailwind CSS",
      content: "I just switched from Bootstrap to Tailwind CSS. Here are my first impressions and tips for beginners making the transition.",
      author: users[3]._id,
      category: "Education",
      tags: ["tailwindcss", "css", "frontend"],
      members: [users[2]._id, users[3]._id],
      upvotes: [users[0]._id, users[2]._id],
      views: 98,
    },
    {
      title: "MongoDB Schema Design - Embedded vs Referenced",
      content: "When should you embed documents vs reference them in MongoDB? Let's discuss real-world scenarios and best practices.",
      author: users[4]._id,
      category: "Technology",
      tags: ["mongodb", "database", "schema", "nosql"],
      members: [users[1]._id, users[4]._id],
      upvotes: [users[0]._id, users[1]._id],
      views: 156,
    },
  ]);

  console.log("✅ Discussions created:", discussions.map((d) => d.title));

  // Create comments
  await Comment.create([
    { content: "Start with the official documentation! React docs are excellent. Then build small projects - a todo app, then a blog.", author: users[1]._id, discussion: discussions[0]._id },
    { content: "I recommend following a structured course first, then doing projects. The projects are what really matter for jobs!", author: users[2]._id, discussion: discussions[0]._id },
    { content: "Socket.IO is easier to get started with and has fallbacks for older browsers. Raw WebSockets give you more control.", author: users[0]._id, discussion: discussions[1]._id },
    { content: "For production apps, Socket.IO is the way to go. It handles reconnection automatically which is critical.", author: users[3]._id, discussion: discussions[1]._id },
    { content: "Store JWT in httpOnly cookies, never localStorage! Use short expiry (15 min) with refresh tokens.", author: users[0]._id, discussion: discussions[2]._id },
  ]);

  console.log("✅ Comments created");
  console.log("\n🎉 Seed complete! Test accounts:");
  users.forEach((u) => console.log(`  📧 ${u.email} | 🔑 password123`));

  process.exit(0);
};

seed().catch((err) => { console.error(err); process.exit(1); });
