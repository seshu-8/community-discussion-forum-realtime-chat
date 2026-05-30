// src/services/api.js
import axios from "axios";
import toast from "react-hot-toast";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("forum_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("forum_token");
      if (window.location.pathname !== "/login" && window.location.pathname !== "/register") {
        window.location.href = "/login";
      }
    }
    const message = error.response?.data?.message || "Something went wrong";
    if (error.response?.status !== 401) toast.error(message);
    return Promise.reject(error);
  }
);

// Discussion API
export const discussionAPI = {
  getAll: (params) => api.get("/discussions", { params }),
  getOne: (id) => api.get(`/discussions/${id}`),
  create: (data) => api.post("/discussions", data),
  update: (id, data) => api.put(`/discussions/${id}`, data),
  delete: (id) => api.delete(`/discussions/${id}`),
  vote: (id, voteType) => api.post(`/discussions/${id}/vote`, { voteType }),
  join: (id) => api.post(`/discussions/${id}/join`),
  getStats: () => api.get("/discussions/stats"),
};

// Comment API
export const commentAPI = {
  getAll: (discussionId) => api.get(`/comments/${discussionId}`),
  create: (discussionId, data) => api.post(`/comments/${discussionId}`, data),
  delete: (id) => api.delete(`/comments/${id}`),
  upvote: (id) => api.post(`/comments/${id}/upvote`),
};

// Message API
export const messageAPI = {
  getAll: (discussionId, params) => api.get(`/messages/${discussionId}`, { params }),
  save: (data) => api.post("/messages", data),
};

// User API
export const userAPI = {
  getProfile: (id) => api.get(`/users/${id}`),
  updateProfile: (data) => api.put("/users/profile", data),
  getNotifications: () => api.get("/users/notifications/me"),
  markRead: () => api.put("/users/notifications/read"),
};

export default api;
