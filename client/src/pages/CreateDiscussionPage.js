// src/pages/CreateDiscussionPage.js
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { MdArrowBack, MdSend } from "react-icons/md";
import { discussionAPI } from "../services/api";
import toast from "react-hot-toast";
import "./CreateDiscussionPage.css";

const CATEGORIES = ["General", "Technology", "Science", "Education", "Health", "Sports", "Entertainment", "Business", "Other"];

const CreateDiscussionPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: "", content: "", category: "General", tags: "" });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!form.title.trim() || form.title.length < 5) errs.title = "Title must be at least 5 characters";
    if (!form.content.trim() || form.content.length < 10) errs.content = "Content must be at least 10 characters";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await discussionAPI.create(form);
      toast.success("Discussion created!");
      navigate(`/discussions/${res.data.discussion._id}`);
    } catch {
      setLoading(false);
    }
  };

  return (
    <div className="create-page fade-in">
      <Link to="/discussions" className="back-btn">
        <MdArrowBack size={18} /> Back to Discussions
      </Link>

      <div className="create-header">
        <h1>Start a Discussion</h1>
        <p className="text-muted">Share your ideas, questions, or topics with the community</p>
      </div>

      <div className="create-layout">
        <form className="create-form card" onSubmit={handleSubmit}>
          {/* Title */}
          <div className="form-group">
            <label className="form-label">Discussion Title *</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="What's your discussion about?"
              className={`form-input ${errors.title ? "input-error" : ""}`}
              maxLength={150}
            />
            <div className="form-footer">
              {errors.title && <span className="error-msg">{errors.title}</span>}
              <span className="char-count">{form.title.length}/150</span>
            </div>
          </div>

          {/* Content */}
          <div className="form-group">
            <label className="form-label">Content *</label>
            <textarea
              name="content"
              value={form.content}
              onChange={handleChange}
              placeholder="Describe your discussion in detail. The more context you give, the better responses you'll get!"
              className={`form-input ${errors.content ? "input-error" : ""}`}
              rows={8}
            />
            <div className="form-footer">
              {errors.content && <span className="error-msg">{errors.content}</span>}
              <span className="char-count">{form.content.length} chars</span>
            </div>
          </div>

          {/* Category + Tags row */}
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select name="category" value={form.category} onChange={handleChange} className="form-input">
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Tags <span className="text-muted">(comma separated)</span></label>
              <input
                type="text"
                name="tags"
                value={form.tags}
                onChange={handleChange}
                placeholder="e.g. react, nodejs, help"
                className="form-input"
              />
            </div>
          </div>

          {/* Submit */}
          <div className="create-actions">
            <Link to="/discussions" className="btn btn-ghost">Cancel</Link>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <div className="spinner" /> : <><MdSend size={16} /> Publish Discussion</>}
            </button>
          </div>
        </form>

        {/* Tips sidebar */}
        <div className="create-tips card">
          <h3>💡 Tips for a great discussion</h3>
          <ul className="tips-list">
            <li>Use a clear, descriptive title</li>
            <li>Provide context and background</li>
            <li>Ask one specific question at a time</li>
            <li>Use tags to help others find your post</li>
            <li>Be respectful and constructive</li>
            <li>Check if similar discussions exist first</li>
          </ul>
          <div className="tips-divider" />
          <h3>📋 Categories</h3>
          <div className="cat-preview">
            {CATEGORIES.map((cat) => (
              <span key={cat} className={`cat-chip ${form.category === cat ? "cat-active" : ""}`}
                onClick={() => setForm((p) => ({ ...p, category: cat }))}>
                {cat}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateDiscussionPage;
