// src/components/discussion/CommentSection.js
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { MdThumbUp, MdDelete, MdReply } from "react-icons/md";
import { commentAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { formatDistanceToNow } from "date-fns";
import toast from "react-hot-toast";
import "./CommentSection.css";

const Comment = ({ comment, onDelete, onUpvote, onReply, currentUser }) => {
  const isAuthor = comment.author?._id === currentUser?._id;
  const hasUpvoted = comment.upvotes?.includes(currentUser?._id);

  return (
    <div className="comment">
      <div className="comment-avatar">
        <img src={comment.author?.avatar} alt={comment.author?.username} className="avatar avatar-sm" />
        {comment.author?.isOnline && <div className="online-dot" style={{ width: 8, height: 8 }} />}
      </div>
      <div className="comment-body">
        <div className="comment-header">
          <Link to={`/profile/${comment.author?._id}`} className="comment-author">{comment.author?.username}</Link>
          <span className="comment-time text-muted">{formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}</span>
          {comment.isEdited && <span className="badge text-muted" style={{ fontSize: "0.7rem" }}>edited</span>}
        </div>
        <p className="comment-text">{comment.content}</p>
        <div className="comment-actions">
          <button className={`comment-action-btn ${hasUpvoted ? "action-active" : ""}`} onClick={() => onUpvote(comment._id)}>
            <MdThumbUp size={14} /> {comment.upvotes?.length || 0}
          </button>
          {currentUser && (
            <button className="comment-action-btn" onClick={() => onReply(comment._id, comment.author?.username)}>
              <MdReply size={14} /> Reply
            </button>
          )}
          {isAuthor && (
            <button className="comment-action-btn action-danger" onClick={() => onDelete(comment._id)}>
              <MdDelete size={14} /> Delete
            </button>
          )}
        </div>

        {/* Nested replies */}
        {comment.replies?.length > 0 && (
          <div className="replies">
            {comment.replies.map((reply) => (
              <div key={reply._id} className="reply">
                <div className="comment-avatar">
                  <img src={reply.author?.avatar} alt={reply.author?.username} className="avatar avatar-sm" />
                </div>
                <div className="comment-body">
                  <div className="comment-header">
                    <Link to={`/profile/${reply.author?._id}`} className="comment-author">{reply.author?.username}</Link>
                    <span className="comment-time text-muted">{formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true })}</span>
                  </div>
                  <p className="comment-text">{reply.content}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const CommentSection = ({ discussionId, isLocked }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState("");
  const [replyTo, setReplyTo] = useState(null); // { id, username }
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    commentAPI.getAll(discussionId)
      .then((res) => setComments(res.data.comments))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [discussionId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    if (!user) return toast.error("Login to comment");

    setSubmitting(true);
    try {
      const res = await commentAPI.create(discussionId, {
        content,
        parentComment: replyTo?.id || null,
      });
      if (replyTo) {
        // Add reply to parent comment's replies
        setComments((prev) =>
          prev.map((c) =>
            c._id === replyTo.id
              ? { ...c, replies: [...(c.replies || []), res.data.comment] }
              : c
          )
        );
      } else {
        setComments((prev) => [res.data.comment, ...prev]);
      }
      setContent("");
      setReplyTo(null);
      toast.success("Comment posted!");
    } catch {}
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await commentAPI.delete(id);
      setComments((prev) => prev.filter((c) => c._id !== id));
      toast.success("Comment deleted");
    } catch {}
  };

  const handleUpvote = async (id) => {
    if (!user) return toast.error("Login to upvote");
    try {
      const res = await commentAPI.upvote(id);
      setComments((prev) =>
        prev.map((c) =>
          c._id === id
            ? { ...c, upvotes: Array(res.data.upvotes).fill(user._id) }
            : c
        )
      );
    } catch {}
  };

  return (
    <div className="comment-section card">
      <h3 className="comment-section-title">Comments ({comments.length})</h3>

      {/* Comment form */}
      {!isLocked && user && (
        <form className="comment-form" onSubmit={handleSubmit}>
          {replyTo && (
            <div className="reply-indicator">
              Replying to <strong>@{replyTo.username}</strong>
              <button type="button" className="cancel-reply" onClick={() => setReplyTo(null)}>✕ Cancel</button>
            </div>
          )}
          <div className="comment-form-row">
            <img src={user.avatar} alt={user.username} className="avatar avatar-md" />
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={replyTo ? `Reply to @${replyTo.username}...` : "Share your thoughts..."}
              className="form-input comment-textarea"
              rows={3}
              maxLength={2000}
              required
            />
          </div>
          <div className="comment-form-footer">
            <span className="text-muted text-sm">{content.length}/2000</span>
            <button type="submit" className="btn btn-primary btn-sm" disabled={submitting || !content.trim()}>
              {submitting ? <div className="spinner" /> : "Post Comment"}
            </button>
          </div>
        </form>
      )}
      {isLocked && <p className="locked-msg">🔒 This discussion is locked. Comments are disabled.</p>}
      {!user && <p className="locked-msg"><Link to="/login">Log in</Link> to post a comment.</p>}

      <div className="divider" />

      {/* Comments list */}
      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: 40 }}><div className="spinner" /></div>
      ) : comments.length === 0 ? (
        <p className="no-comments">No comments yet. Be the first!</p>
      ) : (
        <div className="comments-list">
          {comments.map((c) => (
            <Comment
              key={c._id}
              comment={c}
              onDelete={handleDelete}
              onUpvote={handleUpvote}
              onReply={(id, username) => setReplyTo({ id, username })}
              currentUser={user}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CommentSection;
