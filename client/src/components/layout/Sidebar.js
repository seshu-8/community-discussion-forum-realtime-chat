// src/components/layout/Sidebar.js
import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useSocket } from "../../context/SocketContext";
import {
  MdDashboard, MdForum, MdAddCircle, MdPerson,
  MdLogout, MdClose, MdWifi, MdWifiOff
} from "react-icons/md";
import "./Sidebar.css";

const navItems = [
  { to: "/dashboard", icon: MdDashboard, label: "Dashboard" },
  { to: "/discussions", icon: MdForum, label: "Discussions" },
  { to: "/discussions/new", icon: MdAddCircle, label: "New Discussion" },
];

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const { isConnected } = useSocket();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}

      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="logo-icon">CF</div>
          <span className="logo-text">CommForum</span>
          <button className="sidebar-close" onClick={onClose}><MdClose size={20} /></button>
        </div>

        {/* Connection status */}
        <div className={`connection-status ${isConnected ? "connected" : "disconnected"}`}>
          {isConnected ? <MdWifi size={14} /> : <MdWifiOff size={14} />}
          <span>{isConnected ? "Live Connected" : "Offline"}</span>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-item ${isActive ? "nav-active" : ""}`}
              onClick={onClose}
            >
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User section */}
        <div className="sidebar-footer">
          <NavLink
            to={`/profile/${user?._id}`}
            className="sidebar-user"
            onClick={onClose}
          >
            <div className="relative">
              <img src={user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.username}`} alt={user?.username} className="avatar avatar-md" />
              <div className="online-dot" />
            </div>
            <div className="sidebar-user-info">
              <span className="sidebar-username">{user?.username}</span>
              <span className="sidebar-role">{user?.role}</span>
            </div>
          </NavLink>
          <button className="btn btn-ghost btn-sm logout-btn" onClick={handleLogout}>
            <MdLogout size={16} /> Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
