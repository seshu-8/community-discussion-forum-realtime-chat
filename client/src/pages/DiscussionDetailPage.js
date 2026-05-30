// src/pages/DiscussionDetailPage.js
import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { MdThumbUp, MdThumbDown, MdVisibility, MdPeople, MdDelete, MdArrowBack } from "react-icons/md";
import { discussionAPI, commentAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import CommentSection from "../components/discussion/CommentSection";
import LiveChat from "../components/chat/LiveChat";
import { formatDistanceToNow } from "date-fns";
import toast from "react-hot-toast";
import "./DiscussionDetailPage.css";

const DiscussionDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { joinRoom, leaveRoom, onEvent, offEvent } = useSocket();
  const navigate = useNavigate();

  const [discussion, setDiscussion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("comments");
  const [roomUsers, setRoomUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);

  const fetchDiscussion = useCallback(async () => {
    try {
      const res = await discussionAPI.getOne(id);
      setDiscussion(res.data.discussion);
    } catch {
      navigate("/discussions");
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchDiscussion();

    // Join socket room
    joinRoom(id);

    // Socket events for this room
    const handleRoomUsers = (users) => setRoomUsers(users);
    const handleTyping = (data) => setTypingUsers((prev) => [...prev.filter((u) => u.userId !== data.userId), data]);
    const handleStopTyping = (data) => setTypingUsers((prev) => prev.filter((u) => u.userId !== data.userId));
    const handleUserJoined = (data) => toast.success(`${data.username} joined!`, { duration: 2000 });

    onEvent("roomUsers", handleRoomUsers);
    onEvent("userTyping", handleTyping);
    onEvent("userStopTyping", handleStopTyping);
    onEvent("userJoined", handleUserJoined);

    return () => {
      leaveRoom(id);
      offEvent("roomUsers", handleRoomUsers);
      offEvent("userTyping", handleTyping);
      offEvent("userStopTyping", handleStopTyping);
      offEvent("userJoined", handleUserJoined);
    };
  }, [id, joinRoom, leaveRoom, onEvent, offEvent, fetchDiscussion]);

  const handleVote = async (voteType) => {
    if (!user) return toast.error("Login to vote");
    try {
      const res = await discussionAPI.vote(id, voteType);
      setDiscussion((prev) => ({
        ...prev,
        upvotes: Array(res.data.upvotes).fill(user._id),
        downvotes: Array(res.data.downvotes).fill(null),
      }));
    } catch {}
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this discussion?")) return;
    try {
      await discussionAPI.delete(id);
      toast.success("Discussion deleted");
      navigate("/discussions");
    } catch {}
  };

  const handleJoin = async () => {
    try {
      await discussionAPI.join(id);
      toast.success("Joined discussion!");
      fetchDiscussion();
    } catch {}
  };

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
      <div className="spinner" style={{ width: 40, height: 40 }} />
    </div>
  );

  if (!discussion) return null;

  const hasUpvoted = discussion.upvotes?.some((v) => v === user?._id || v?._id === user?._id);
  const hasDownvoted = discussion.downvotes?.some((v) => v === user?._id || v?._id === user?._id);
  const isMember = discussion.members?.some((m) => m._id === user?._id || m === user?._id);
  const isAuthor = discussion.author?._id === user?._id || discussion.author === user?._id;

  return (
    <div className="detail-page fade-in">
      {/* Back */}
      <Link to="/discussions" className="back-btn">
        <MdArrowBack size={18} /> Back to Discussions
      </Link>

      {/* Discussion header */}
      <div className="disc-header card">
        <div className="disc-header-top">
          <div className="disc-header-meta">
            <span className="badge badge-accent">{discussion.category}</span>
            {discussion.tags?.map((tag) => (
              <span key={tag} className="tag">#{tag}</span>
            ))}
          </div>
          {isAuthor && (
            <button className="btn btn-danger btn-sm" onClick={handleDelete}>
              <MdDelete size={16} /> Delete
            </button>
          )}
        </div>

        <h1 className="disc-full-title">{discussion.title}</h1>
        <p className="disc-full-content">{discussion.content}</p>

        <div className="disc-header-footer">
          <div className="disc-author-info">
            <div className="relative">
              <img src={discussion.author?.avatar} alt={discussion.author?.username} className="avatar avatar-md" />
              {discussion.author?.isOnline && <div className="online-dot" />}
            </div>
            <div>
              <Link to={`/profile/${discussion.author?._id}`} className="author-link">{discussion.author?.username}</Link>
              <div className="text-muted" style={{ fontSize: "0.8rem" }}>
                {formatDistanceToNow(new Date(discussion.createdAt), { addSuffix: true })}
              </div>
            </div>
          </div>

          <div className="disc-actions">
            <button className={`vote-btn ${hasUpvoted ? "voted-up" : ""}`} onClick={() => handleVote("up")}>
              <MdThumbUp size={16} /> {discussion.upvotes?.length || 0}
            </button>
            <button className={`vote-btn ${hasDownvoted ? "voted-down" : ""}`} onClick={() => handleVote("down")}>
              <MdThumbDown size={16} /> {discussion.downvotes?.length || 0}
            </button>
            <span className="disc-stat"><MdVisibility size={16} /> {discussion.views}</span>
            <span className="disc-stat"><MdPeople size={16} /> {discussion.members?.length || 0}</span>
            {!isMember && user && (
              <button className="btn btn-primary btn-sm" onClick={handleJoin}>Join Discussion</button>
            )}
          </div>
        </div>

        {/* Online users in room */}
        {roomUsers.length > 0 && (
          <div className="room-users">
            <span className="room-label">In this room:</span>
            <div className="room-avatars">
              {roomUsers.slice(0, 8).map((u) => (
                <div key={u.userId} className="room-avatar" title={u.username}>
                  <img src={u.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${u.username}`} alt={u.username} className="avatar" style={{ width: 28, height: 28, border: "2px solid var(--success)" }} />
                </div>
              ))}
              {roomUsers.length > 8 && <span className="text-muted text-sm">+{roomUsers.length - 8} more</span>}
            </div>
          </div>
        )}
      </div>

      {/* Tab switch: Comments vs Live Chat */}
      <div className="detail-tabs">
        <button
          className={`tab-btn ${activeTab === "comments" ? "tab-active" : ""}`}
          onClick={() => setActiveTab("comments")}
        >
          💬 Comments ({discussion.commentCount})
        </button>
        <button
          className={`tab-btn ${activeTab === "chat" ? "tab-active" : ""}`}
          onClick={() => setActiveTab("chat")}
        >
          ⚡ Live Chat
          {roomUsers.length > 0 && (
            <span className="live-badge">{roomUsers.length} online</span>
          )}
        </button>
      </div>

      {/* Tab content */}
      {activeTab === "comments" ? (
        <CommentSection discussionId={id} isLocked={discussion.isLocked} />
      ) : (
        <LiveChat
          discussionId={id}
          typingUsers={typingUsers}
          roomUsers={roomUsers}
        />
      )}
    </div>
  );
};

export default DiscussionDetailPage;
