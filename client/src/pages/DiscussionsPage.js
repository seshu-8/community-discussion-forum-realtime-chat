// src/pages/DiscussionsPage.js
import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { MdAdd, MdThumbUp, MdThumbDown, MdVisibility, MdComment, MdFilterList } from "react-icons/md";
import { discussionAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { formatDistanceToNow } from "date-fns";
import toast from "react-hot-toast";
import "./DiscussionsPage.css";

const CATEGORIES = ["All", "Technology", "Science", "Education", "Health", "Sports", "Entertainment", "Business", "General", "Other"];
const SORT_OPTIONS = [
  { value: "latest", label: "Latest" },
  { value: "popular", label: "Most Viewed" },
  { value: "top", label: "Top Voted" },
];

const DiscussionCard = ({ discussion, onVote, currentUser }) => {
  const navigate = useNavigate();
  const hasUpvoted = discussion.upvotes?.includes(currentUser?._id);
  const hasDownvoted = discussion.downvotes?.includes(currentUser?._id);

  return (
    <div className="discussion-card card fade-in">
      <div className="disc-card-body" onClick={() => navigate(`/discussions/${discussion._id}`)}>
        <div className="disc-meta-top">
          <span className="disc-category badge badge-accent">{discussion.category}</span>
          {discussion.isPinned && <span className="badge badge-warning">📌 Pinned</span>}
          {discussion.isLocked && <span className="badge badge-danger">🔒 Locked</span>}
        </div>
        <h3 className="disc-title">{discussion.title}</h3>
        <p className="disc-preview">{discussion.content?.slice(0, 150)}{discussion.content?.length > 150 && "..."}</p>
        <div className="disc-tags">
          {(discussion.tags || []).slice(0, 4).map((tag) => (
            <span key={tag} className="tag">#{tag}</span>
          ))}
        </div>
      </div>

      <div className="disc-card-footer">
        <div className="disc-author">
          <div className="relative">
            <img src={discussion.author?.avatar} alt={discussion.author?.username} className="avatar avatar-sm" />
            {discussion.author?.isOnline && <div className="online-dot" style={{ width: 8, height: 8 }} />}
          </div>
          <div>
            <span className="author-name">{discussion.author?.username}</span>
            <span className="post-time text-muted"> · {formatDistanceToNow(new Date(discussion.createdAt), { addSuffix: true })}</span>
          </div>
        </div>

        <div className="disc-stats">
          <button
            className={`vote-btn ${hasUpvoted ? "voted-up" : ""}`}
            onClick={(e) => { e.stopPropagation(); onVote(discussion._id, "up"); }}
          >
            <MdThumbUp size={16} /> {discussion.upvotes?.length || 0}
          </button>
          <button
            className={`vote-btn ${hasDownvoted ? "voted-down" : ""}`}
            onClick={(e) => { e.stopPropagation(); onVote(discussion._id, "down"); }}
          >
            <MdThumbDown size={16} /> {discussion.downvotes?.length || 0}
          </button>
          <span className="stat-item"><MdVisibility size={16} /> {discussion.views}</span>
          <span className="stat-item"><MdComment size={16} /> {discussion.commentCount}</span>
        </div>
      </div>
    </div>
  );
};

const DiscussionsPage = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(searchParams.get("category") || "All");
  const [sort, setSort] = useState("latest");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const fetchDiscussions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await discussionAPI.getAll({ category: category !== "All" ? category : "", sort, page, limit: 8 });
      setDiscussions(res.data.discussions);
      setPagination(res.data.pagination);
    } catch {}
    finally { setLoading(false); }
  }, [category, sort, page]);

  useEffect(() => { fetchDiscussions(); }, [fetchDiscussions]);

  const handleVote = async (id, voteType) => {
    if (!user) return toast.error("Login to vote");
    try {
      const res = await discussionAPI.vote(id, voteType);
      setDiscussions((prev) =>
        prev.map((d) => d._id === id
          ? { ...d, upvotes: Array(res.data.upvotes).fill(user._id), downvotes: Array(res.data.downvotes).fill(null) }
          : d
        )
      );
    } catch {}
  };

  return (
    <div className="discussions-page fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1>Community Discussions</h1>
          <p className="text-muted">{pagination.total || 0} discussions · {user ? "Logged in" : "Browse as guest"}</p>
        </div>
        <Link to="/discussions/new" className="btn btn-primary">
          <MdAdd size={18} /> New Discussion
        </Link>
      </div>

      {/* Filters */}
      <div className="filters-bar card">
        <div className="category-filters">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              className={`filter-chip ${category === cat ? "filter-active" : ""}`}
              onClick={() => { setCategory(cat); setPage(1); }}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="sort-select">
          <MdFilterList size={16} style={{ color: "var(--text-muted)" }} />
          <select className="form-input" value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Discussions list */}
      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
          <div className="spinner" style={{ width: 40, height: 40 }} />
        </div>
      ) : discussions.length === 0 ? (
        <div className="empty-state card">
          <p>No discussions found</p>
          <Link to="/discussions/new" className="btn btn-primary mt-2">Start the first one!</Link>
        </div>
      ) : (
        <div className="discussions-list">
          {discussions.map((d) => (
            <DiscussionCard key={d._id} discussion={d} onVote={handleVote} currentUser={user} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="pagination">
          <button className="btn btn-ghost btn-sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>← Prev</button>
          <span className="text-muted">Page {page} of {pagination.pages}</span>
          <button className="btn btn-ghost btn-sm" disabled={page >= pagination.pages} onClick={() => setPage((p) => p + 1)}>Next →</button>
        </div>
      )}
    </div>
  );
};

export default DiscussionsPage;
