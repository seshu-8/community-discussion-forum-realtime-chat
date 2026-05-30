// src/pages/DashboardPage.js
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MdForum, MdPeople, MdTrendingUp, MdWifi, MdArrowForward, MdAdd } from "react-icons/md";
import { discussionAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { formatDistanceToNow } from "date-fns";
import "./DashboardPage.css";

const CATEGORIES = ["Technology", "Science", "Education", "Health", "Sports", "Entertainment", "Business", "General"];
const CATEGORY_COLORS = {
  Technology: "#6366f1", Science: "#3b82f6", Education: "#10b981",
  Health: "#f59e0b", Sports: "#ef4444", Entertainment: "#8b5cf6",
  Business: "#06b6d4", General: "#6b7280",
};

const StatCard = ({ icon: Icon, label, value, trend, color }) => (
  <div className="stat-card card">
    <div className="stat-icon" style={{ background: `${color}22`, color }}>
      <Icon size={22} />
    </div>
    <div className="stat-info">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      {trend && <span className="stat-trend">↑ {trend}</span>}
    </div>
  </div>
);

const DashboardPage = () => {
  const { user } = useAuth();
  const { isConnected, onlineUsers } = useSocket();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    discussionAPI.getStats()
      .then((res) => setStats(res.data.stats))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "50vh" }}>
      <div className="spinner" style={{ width: 40, height: 40 }} />
    </div>
  );

  return (
    <div className="dashboard fade-in">
      {/* Welcome Banner */}
      <div className="welcome-banner">
        <div className="welcome-text">
          <h1>Welcome back, <span className="name-highlight">{user?.username}</span> 👋</h1>
          <p>Here's what's happening in the community today.</p>
        </div>
        <div className="welcome-actions">
          <Link to="/discussions/new" className="btn btn-primary">
            <MdAdd size={18} /> New Discussion
          </Link>
          <Link to="/discussions" className="btn btn-ghost">
            Browse All
          </Link>
        </div>
      </div>

      {/* Stats row */}
      <div className="stats-grid">
        <StatCard icon={MdForum} label="Total Discussions" value={stats?.totalDiscussions || 0} color="#6366f1" />
        <StatCard icon={MdPeople} label="Total Members" value={stats?.totalUsers || 0} color="#10b981" />
        <StatCard icon={MdWifi} label="Online Now" value={stats?.onlineUsers || 0} color="#f59e0b" />
        <StatCard icon={MdTrendingUp} label="Active Today" value="Live" trend="Real-time" color="#3b82f6" />
      </div>

      {/* Main content */}
      <div className="dashboard-grid">
        {/* Recent discussions */}
        <div className="dashboard-section card">
          <div className="section-header">
            <h2>Recent Discussions</h2>
            <Link to="/discussions" className="view-all">View All <MdArrowForward size={16} /></Link>
          </div>
          <div className="recent-list">
            {(stats?.recentDiscussions || []).map((d) => (
              <div key={d._id} className="recent-item" onClick={() => navigate(`/discussions/${d._id}`)}>
                <div className="recent-info">
                  <div className="recent-category" style={{ color: CATEGORY_COLORS[d.category] || "#6366f1" }}>
                    {d.category}
                  </div>
                  <h4 className="recent-title">{d.title}</h4>
                  <div className="recent-meta">
                    <img src={d.author?.avatar} alt={d.author?.username} className="avatar avatar-sm" />
                    <span>{d.author?.username}</span>
                    <span className="text-muted">· {formatDistanceToNow(new Date(d.createdAt), { addSuffix: true })}</span>
                  </div>
                </div>
                <MdArrowForward size={16} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
              </div>
            ))}
          </div>
        </div>

        {/* Right column */}
        <div className="dashboard-aside">
          {/* Categories breakdown */}
          <div className="card aside-card">
            <h3 className="aside-title">Categories</h3>
            <div className="category-list">
              {(stats?.categories || []).slice(0, 6).map((cat) => (
                <div key={cat._id} className="category-row" onClick={() => navigate(`/discussions?category=${cat._id}`)}>
                  <div className="category-dot" style={{ background: CATEGORY_COLORS[cat._id] || "#6366f1" }} />
                  <span className="category-name">{cat._id}</span>
                  <span className="category-count">{cat.count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Connection status */}
          <div className="card aside-card live-card">
            <div className="live-indicator">
              <span className={`live-dot ${isConnected ? "live" : "offline"}`} />
              <span className="live-label">{isConnected ? "Live Connected" : "Offline"}</span>
            </div>
            <p className="live-desc">
              {isConnected
                ? `Real-time updates active. ${onlineUsers.length} user(s) online.`
                : "Reconnecting to live server..."}
            </p>
          </div>

          {/* Quick actions */}
          <div className="card aside-card">
            <h3 className="aside-title">Quick Actions</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Link to="/discussions/new" className="btn btn-primary btn-sm">
                <MdAdd size={16} /> Start Discussion
              </Link>
              <Link to="/discussions" className="btn btn-ghost btn-sm">
                <MdForum size={16} /> Browse Community
              </Link>
              <Link to={`/profile/${user?._id}`} className="btn btn-ghost btn-sm">
                <MdPeople size={16} /> My Profile
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
