// src/pages/ProfilePage.js
import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { MdForum, MdCalendarToday, MdEdit, MdCheck } from "react-icons/md";
import { userAPI, discussionAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { format } from "date-fns";
import toast from "react-hot-toast";
import "./ProfilePage.css";

const ProfilePage = () => {
  const { id } = useParams();
  const { user: currentUser, setUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [bio, setBio] = useState("");

  const isOwn = currentUser?._id === id;

  useEffect(() => {
    Promise.all([
      userAPI.getProfile(id),
      discussionAPI.getAll({ limit: 5 }),
    ])
      .then(([userRes, discRes]) => {
        setProfile(userRes.data.user);
        setBio(userRes.data.user.bio || "");
        // Filter discussions by this user
        setDiscussions(discRes.data.discussions.filter((d) => d.author?._id === id || d.author === id));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleSaveBio = async () => {
    try {
      const res = await userAPI.updateProfile({ bio });
      setProfile((p) => ({ ...p, bio }));
      if (isOwn) setUser((prev) => ({ ...prev, bio }));
      setEditMode(false);
      toast.success("Profile updated!");
    } catch {}
  };

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
      <div className="spinner" style={{ width: 40, height: 40 }} />
    </div>
  );

  if (!profile) return <p className="text-muted" style={{ textAlign: "center", padding: 60 }}>User not found</p>;

  return (
    <div className="profile-page fade-in">
      {/* Profile card */}
      <div className="profile-header card">
        <div className="profile-cover" />
        <div className="profile-info">
          <div className="profile-avatar-wrap">
            <img src={profile.avatar} alt={profile.username} className="avatar profile-avatar" />
            {profile.isOnline && <div className="online-dot profile-online" />}
          </div>
          <div className="profile-details">
            <div className="profile-name-row">
              <h1 className="profile-username">{profile.username}</h1>
              <span className={`badge ${profile.role === "admin" ? "badge-warning" : profile.role === "moderator" ? "badge-accent" : ""}`}>
                {profile.role}
              </span>
              {profile.isOnline
                ? <span className="badge badge-success">● Online</span>
                : <span className="text-muted text-sm">Last seen {profile.lastSeen ? format(new Date(profile.lastSeen), "MMM d, yyyy") : "Unknown"}</span>
              }
            </div>

            {/* Bio */}
            <div className="profile-bio-wrap">
              {editMode ? (
                <div className="bio-edit">
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="form-input"
                    rows={3}
                    maxLength={200}
                    placeholder="Tell the community about yourself..."
                  />
                  <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                    <button className="btn btn-primary btn-sm" onClick={handleSaveBio}><MdCheck size={16} /> Save</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => { setEditMode(false); setBio(profile.bio || ""); }}>Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="bio-display">
                  <p className="profile-bio">{profile.bio || (isOwn ? "No bio yet. Click Edit to add one." : "No bio.")}</p>
                  {isOwn && (
                    <button className="btn btn-ghost btn-sm" onClick={() => setEditMode(true)}>
                      <MdEdit size={14} /> Edit Bio
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="profile-meta">
              <span className="meta-item"><MdCalendarToday size={14} /> Joined {format(new Date(profile.createdAt), "MMMM yyyy")}</span>
              <span className="meta-item"><MdForum size={14} /> {discussions.length} discussions</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent discussions */}
      <div className="profile-section card">
        <h2 className="section-title">Recent Discussions</h2>
        {discussions.length === 0 ? (
          <p className="text-muted" style={{ padding: "20px 0" }}>No discussions yet.</p>
        ) : (
          <div className="profile-discussions">
            {discussions.map((d) => (
              <Link key={d._id} to={`/discussions/${d._id}`} className="profile-disc-item">
                <div>
                  <span className="badge badge-accent" style={{ fontSize: "0.7rem", marginBottom: 4 }}>{d.category}</span>
                  <h4 className="profile-disc-title">{d.title}</h4>
                  <span className="text-muted text-sm">
                    {d.upvotes?.length || 0} upvotes · {d.commentCount} comments · {d.views} views
                  </span>
                </div>
                <span className="text-muted text-sm">{format(new Date(d.createdAt), "MMM d")}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
