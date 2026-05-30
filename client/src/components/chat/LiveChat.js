// src/components/chat/LiveChat.js
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import { useSocket } from "../../context/SocketContext";
import { messageAPI } from "../../services/api";
import { formatDistanceToNow } from "date-fns";
import { MdSend } from "react-icons/md";
import "./LiveChat.css";

const LiveChat = ({ discussionId, typingUsers, roomUsers }) => {
  const { user } = useAuth();
  const { sendMessage, emitTyping, emitStopTyping, onEvent, offEvent } = useSocket();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef(null);
  const typingTimerRef = useRef(null);

  // Load message history
  useEffect(() => {
    messageAPI.getAll(discussionId)
      .then((res) => setMessages(res.data.messages))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [discussionId]);

  // Listen for new messages via socket
  useEffect(() => {
    const handleNewMessage = (msg) => {
      setMessages((prev) => {
        // Avoid duplicates
        if (prev.some((m) => m._id === msg._id)) return prev;
        return [...prev, msg];
      });
    };

    const handleHistory = (history) => {
      setMessages(history);
      setLoading(false);
    };

    onEvent("newMessage", handleNewMessage);
    onEvent("messageHistory", handleHistory);

    return () => {
      offEvent("newMessage", handleNewMessage);
      offEvent("messageHistory", handleHistory);
    };
  }, [onEvent, offEvent]);

  // Scroll to bottom on new message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = useCallback(() => {
    if (!input.trim() || !user) return;
    sendMessage(discussionId, input.trim());
    setInput("");
    emitStopTyping(discussionId);
  }, [input, user, sendMessage, discussionId, emitStopTyping]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    emitTyping(discussionId);
    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => emitStopTyping(discussionId), 2000);
  };

  const isOwnMessage = (msg) => msg.sender?._id === user?._id || msg.sender === user?._id;

  const groupedMessages = messages.reduce((groups, msg) => {
    const date = new Date(msg.createdAt).toDateString();
    if (!groups[date]) groups[date] = [];
    groups[date].push(msg);
    return groups;
  }, {});

  return (
    <div className="live-chat card">
      {/* Chat header */}
      <div className="chat-header">
        <div className="chat-title">
          <span className="live-indicator-dot" />
          <span>Live Chat</span>
        </div>
        <div className="chat-online">
          {roomUsers.map((u) => (
            <div key={u.userId} className="room-mini-avatar" title={u.username}>
              <img src={u.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${u.username}`} alt={u.username} className="avatar" style={{ width: 24, height: 24 }} />
            </div>
          ))}
          <span className="chat-count">{roomUsers.length} online</span>
        </div>
      </div>

      {/* Messages */}
      <div className="chat-messages">
        {loading ? (
          <div className="chat-loading"><div className="spinner" /></div>
        ) : messages.length === 0 ? (
          <div className="chat-empty">
            <p>⚡ No messages yet. Start the conversation!</p>
          </div>
        ) : (
          Object.entries(groupedMessages).map(([date, msgs]) => (
            <div key={date}>
              <div className="date-divider"><span>{date === new Date().toDateString() ? "Today" : date}</span></div>
              {msgs.map((msg) => {
                const own = isOwnMessage(msg);
                return (
                  <div key={msg._id} className={`chat-message ${own ? "msg-own" : "msg-other"}`}>
                    {!own && (
                      <img
                        src={msg.sender?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${msg.sender?.username}`}
                        alt={msg.sender?.username}
                        className="avatar avatar-sm msg-avatar"
                      />
                    )}
                    <div className="msg-content-wrap">
                      {!own && <span className="msg-sender">{msg.sender?.username}</span>}
                      <div className={`msg-bubble ${own ? "bubble-own" : "bubble-other"}`}>
                        {msg.content}
                      </div>
                      <span className="msg-time">
                        {formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    {own && (
                      <img
                        src={msg.sender?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${msg.sender?.username}`}
                        alt={msg.sender?.username}
                        className="avatar avatar-sm msg-avatar"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          ))
        )}

        {/* Typing indicator */}
        {typingUsers.length > 0 && (
          <div className="typing-indicator">
            <div className="typing-dots">
              <span /><span /><span />
            </div>
            <span className="typing-text">
              {typingUsers.map((u) => u.username).join(", ")} {typingUsers.length === 1 ? "is" : "are"} typing...
            </span>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="chat-input-area">
        {!user ? (
          <p className="chat-login-msg">Please log in to join the chat</p>
        ) : (
          <div className="chat-input-row">
            <img src={user.avatar} alt={user.username} className="avatar avatar-sm" />
            <textarea
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Type a message... (Enter to send)"
              className="chat-input form-input"
              rows={1}
              maxLength={1000}
            />
            <button className="btn btn-primary btn-icon send-btn" onClick={handleSend} disabled={!input.trim()}>
              <MdSend size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveChat;
