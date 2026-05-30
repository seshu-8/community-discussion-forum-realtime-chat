# 🌐 Community Discussion Forum with Real-Time Chat

> A full-stack MERN application with Socket.IO real-time communication — built as a portfolio/proof-of-work project for Full Stack Developer roles.

![Stack](https://img.shields.io/badge/Stack-MERN-61dafb?style=flat-square)
![Socket.IO](https://img.shields.io/badge/Real--Time-Socket.IO-black?style=flat-square)
![JWT](https://img.shields.io/badge/Auth-JWT-orange?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## 📌 Project Overview

**CommForum** is a full-featured community discussion platform where users can:
- Register/login with JWT authentication
- Create and browse discussion threads by category
- Post comments with upvotes and nested replies
- Join live discussion rooms with real-time Socket.IO chat
- See online users, typing indicators, and live notifications
- View and manage their user profile

---

## ❓ Problem It Solves

Online communities lack integrated real-time discussion tools. Traditional forums are static — you post and refresh to see replies. CommForum combines **threaded discussions** with **live chat** in the same room, enabling:
- Students to collaborate on topics instantly
- Support communities to get real-time help
- Companies to build internal knowledge bases
- Online groups to discuss with live presence awareness

---

## ✨ Features

### 🔐 Authentication
- Secure JWT-based register & login
- Password hashing with bcryptjs
- Protected routes on both frontend & backend
- Auto token refresh via interceptors

### 💬 Discussions
- Create, read, update, delete discussions
- Category filtering (Technology, Education, Science, etc.)
- Tag system with full-text search support
- Upvote / downvote system
- View counter, comment counter
- Pin & lock discussions (admin)

### 💡 Comments
- Nested comment replies
- Comment upvoting
- Real-time count updates
- Author-only delete

### ⚡ Real-Time Chat (Socket.IO)
- Per-discussion live chat rooms
- Online user list in each room
- Typing indicators ("Alice is typing...")
- Message history (persisted in MongoDB)
- Join/leave room notifications
- New comment notifications broadcast

### 👤 User Profiles
- Avatar via DiceBear API
- Editable bio
- Online/offline status with last-seen
- Discussion history per user

### 📊 Advanced Dashboard
- Stats: total discussions, members, online users
- Recent discussions feed
- Category breakdown chart
- Quick action panel
- Live connection status indicator

---

## 🛠 Tech Stack

| Layer       | Technology                        |
|-------------|-----------------------------------|
| Frontend    | React.js 18, React Router v6      |
| Styling     | Custom CSS with CSS Variables     |
| Real-Time   | Socket.IO Client                  |
| HTTP Client | Axios                             |
| Backend     | Node.js, Express.js               |
| Database    | MongoDB, Mongoose ODM             |
| Auth        | JWT (jsonwebtoken), bcryptjs      |
| WebSockets  | Socket.IO Server                  |
| Utilities   | date-fns, react-hot-toast, react-icons |

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT (React)                       │
│  Pages: Login | Register | Dashboard | Discussions | Chat   │
│  Context: AuthContext | SocketContext                       │
│  Services: api.js (Axios) | Socket events                   │
└────────────────────┬────────────────────────────────────────┘
                     │  HTTP REST + WebSocket
┌────────────────────▼────────────────────────────────────────┐
│                     SERVER (Express)                        │
│  Routes: /auth | /discussions | /comments | /messages       │
│  Middleware: JWT protect | Error handler                    │
│  Socket.IO: joinRoom | sendMessage | typing | disconnect    │
└────────────────────┬────────────────────────────────────────┘
                     │  Mongoose ODM
┌────────────────────▼────────────────────────────────────────┐
│                    MongoDB Database                         │
│  Collections: users | discussions | comments | messages     │
└─────────────────────────────────────────────────────────────┘
```

---

## 📁 Folder Structure

```
Community-Discussion-Forum-RealTime-Chat/
├── client/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── components/
│       │   ├── chat/
│       │   │   ├── LiveChat.js          # Socket.IO real-time chat UI
│       │   │   └── LiveChat.css
│       │   ├── discussion/
│       │   │   ├── CommentSection.js    # Nested comments + upvotes
│       │   │   └── CommentSection.css
│       │   └── layout/
│       │       ├── Layout.js            # App shell
│       │       ├── Sidebar.js           # Navigation sidebar
│       │       └── Topbar.js            # Header + search + notifications
│       ├── context/
│       │   ├── AuthContext.js           # Global auth state
│       │   └── SocketContext.js         # Socket.IO connection manager
│       ├── pages/
│       │   ├── LoginPage.js
│       │   ├── RegisterPage.js
│       │   ├── DashboardPage.js         # Stats + recent activity
│       │   ├── DiscussionsPage.js       # Filterable discussion list
│       │   ├── DiscussionDetailPage.js  # Full thread + chat tabs
│       │   ├── CreateDiscussionPage.js
│       │   └── ProfilePage.js
│       ├── services/
│       │   └── api.js                   # Axios instance + all API calls
│       ├── App.js                       # Routes + providers
│       └── index.css                    # Global design system
│
├── server/
│   ├── config/
│   │   ├── db.js                        # MongoDB connection
│   │   └── seed.js                      # Sample data seeder
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── discussionController.js
│   │   ├── commentController.js
│   │   └── messageController.js
│   ├── middleware/
│   │   └── authMiddleware.js            # JWT protect + optionalAuth
│   ├── models/
│   │   ├── User.js
│   │   ├── Discussion.js
│   │   ├── Comment.js
│   │   └── Message.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── discussionRoutes.js
│   │   ├── commentRoutes.js
│   │   ├── messageRoutes.js
│   │   └── userRoutes.js
│   ├── sockets/
│   │   └── socketHandler.js             # All Socket.IO events
│   └── index.js                         # Express + Socket.IO server
│
├── .gitignore
└── README.md
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint            | Description        | Auth |
|--------|---------------------|--------------------|------|
| POST   | /api/auth/register  | Register user      | No   |
| POST   | /api/auth/login     | Login user         | No   |
| GET    | /api/auth/me        | Get current user   | Yes  |
| POST   | /api/auth/logout    | Logout             | Yes  |

### Discussions
| Method | Endpoint                    | Description          | Auth |
|--------|-----------------------------|----------------------|------|
| GET    | /api/discussions            | Get all (paginated)  | No   |
| POST   | /api/discussions            | Create discussion    | Yes  |
| GET    | /api/discussions/:id        | Get single           | No   |
| PUT    | /api/discussions/:id        | Update               | Yes  |
| DELETE | /api/discussions/:id        | Delete               | Yes  |
| POST   | /api/discussions/:id/vote   | Upvote / downvote    | Yes  |
| POST   | /api/discussions/:id/join   | Join room            | Yes  |
| GET    | /api/discussions/stats      | Dashboard stats      | No   |

### Comments
| Method | Endpoint                        | Description      | Auth |
|--------|---------------------------------|------------------|------|
| GET    | /api/comments/:discussionId     | Get all comments | No   |
| POST   | /api/comments/:discussionId     | Post comment     | Yes  |
| DELETE | /api/comments/:id               | Delete comment   | Yes  |
| POST   | /api/comments/:id/upvote        | Upvote comment   | Yes  |

### Messages
| Method | Endpoint                        | Description        | Auth |
|--------|---------------------------------|--------------------|------|
| GET    | /api/messages/:discussionId     | Get chat history   | Yes  |
| POST   | /api/messages                   | Save message (REST)| Yes  |

---

## ⚡ Socket.IO Events

### Client → Server (emit)
| Event             | Payload                     | Description                  |
|-------------------|-----------------------------|------------------------------|
| `joinRoom`        | `{ roomId }`                | Join a discussion room       |
| `leaveRoom`       | `{ roomId }`                | Leave a room                 |
| `sendMessage`     | `{ roomId, content }`       | Send chat message            |
| `typing`          | `{ roomId }`                | User started typing          |
| `stopTyping`      | `{ roomId }`                | User stopped typing          |
| `newCommentNotify`| `{ discussionId, ... }`     | Notify room of new comment   |

### Server → Client (on)
| Event               | Payload                     | Description                     |
|---------------------|-----------------------------|---------------------------------|
| `newMessage`        | message object              | New chat message broadcast      |
| `messageHistory`    | messages array              | Past messages on room join      |
| `roomUsers`         | users array                 | Updated room user list          |
| `userJoined`        | `{ username, message }`     | User joined notification        |
| `userLeft`          | `{ username, message }`     | User left notification          |
| `userTyping`        | `{ username, userId }`      | Typing indicator                |
| `userStopTyping`    | `{ userId }`                | Stop typing indicator           |
| `userOnline`        | `{ userId, username }`      | Global online event             |
| `userOffline`       | `{ userId }`                | Global offline event            |
| `commentNotification` | `{ message, discussionId }` | New comment alert             |

---

## 🚀 How to Run

### Prerequisites
- Node.js v18+
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/community-discussion-forum.git
cd community-discussion-forum
```

### 2. Setup Backend
```bash
cd server
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm run dev
```

### 3. Seed sample data (optional)
```bash
cd server
npm run seed
```

### 4. Setup Frontend
```bash
cd client
npm install
cp .env.example .env
npm start
```

### 5. Open in browser
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api
- Health check: http://localhost:5000/api/health

### Demo Login
```
Email: alice@forum.com
Password: password123
```

---

## 📸 Screenshots

| Page | Description |
|------|-------------|
| Login | JWT auth with demo fill button |
| Register | Form validation + account creation |
| Dashboard | Stats cards, recent activity, category chart |
| Discussions | Filter by category, sort, vote |
| Discussion Detail | Full thread, comment section, live chat tabs |
| Live Chat | Real-time Socket.IO messages, typing indicator |
| Profile | Bio editing, discussion history, online status |

---

## 🎓 Learning Outcomes

After building this project, you will understand:

1. **MERN Stack** — React frontend consuming a Node.js + Express + MongoDB backend
2. **REST API Design** — Proper routing, controllers, middleware separation
3. **JWT Authentication** — Secure token-based auth with protected routes
4. **Socket.IO** — Real-time bidirectional communication, rooms, events
5. **Mongoose ODM** — Schema design, population, aggregation
6. **React Patterns** — Context API, custom hooks, protected routing
7. **State Management** — Global auth + socket state with React Context
8. **Error Handling** — Consistent error responses, Axios interceptors
9. **Database Design** — Normalized vs embedded documents in MongoDB
10. **GitHub Workflow** — Branching, commits, documentation

---

## 🏷 GitHub Tags

`mern-stack` `react` `nodejs` `expressjs` `mongodb` `socket-io` `real-time-chat` `jwt-authentication` `full-stack` `community-forum` `portfolio-project`

---

## 📄 License

MIT — Free to use for learning and portfolio purposes.

---

## 👨‍💻 Author

Built as a portfolio project demonstrating full-stack development skills.  
Feel free to fork, star ⭐, and extend!
