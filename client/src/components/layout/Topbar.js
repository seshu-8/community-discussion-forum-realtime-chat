// src/components/layout/Topbar.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MdMenu, MdNotifications, MdSearch } from "react-icons/md";
import { useAuth } from "../../context/AuthContext";
import { userAPI } from "../../services/api";
import "./Topbar.css";

const Topbar = ({ onMenuClick }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [showNotif, setShowNotif] = useState(false);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    userAPI.getNotifications()
      .then((res) => {
        setNotifications(res.data.notifications.slice(0, 5));
        setUnread(res.data.notifications.filter((n) => !n.read).length);
      })
      .catch(() => {});
  }, []);

  const handleMarkRead = async () => {
    await userAPI.markRead();
    setUnread(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="btn-icon btn" onClick={onMenuClick} style={{ display: "none" }} id="menu-btn">
          <MdMenu size={22} />
        </button>
        <div className="topbar-search">
          <MdSearch size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search discussions..."
            className="search-input"
            onKeyDown={(e) => e.key === "Enter" && navigate(`/discussions?search=${e.target.value}`)}
          />
        </div>
      </div>

      <div className="topbar-right">
        {/* Notifications */}
        <div className="notif-wrapper">
          <button className="btn btn-icon notif-btn" onClick={() => setShowNotif((p) => !p)}>
            <MdNotifications size={20} />
            {unread > 0 && <span className="notif-badge">{unread}</span>}
          </button>

          {showNotif && (
            <div className="notif-dropdown">
              <div className="notif-header">
                <span>Notifications</span>
                {unread > 0 && <button className="text-sm" style={{ color: "var(--accent-light)", background: "none", border: "none", cursor: "pointer" }} onClick={handleMarkRead}>Mark all read</button>}
              </div>
              {notifications.length === 0 ? (
                <p className="notif-empty">No notifications yet</p>
              ) : (
                notifications.map((n, i) => (
                  <div key={i} className={`notif-item ${!n.read ? "notif-unread" : ""}`}>
                    <p className="notif-message">{n.message}</p>
                    <span className="notif-time text-muted">{new Date(n.createdAt).toLocaleDateString()}</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* User avatar */}
        <button className="topbar-avatar" onClick={() => navigate(`/profile/${user?._id}`)}>
          <img src={user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.username}`} alt={user?.username} className="avatar avatar-sm" />
        </button>
      </div>
    </header>
  );
};

export default Topbar;
