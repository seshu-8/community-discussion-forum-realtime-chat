// src/context/SocketContext.js
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext";

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { isAuthenticated, getToken } = useAuth();
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    if (isAuthenticated) {
      const token = getToken();
      const socket = io(process.env.REACT_APP_SOCKET_URL || "http://localhost:5000", {
        auth: { token },
        transports: ["websocket", "polling"],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });

      socket.on("connect", () => { setIsConnected(true); console.log("🔌 Socket connected"); });
      socket.on("disconnect", () => { setIsConnected(false); console.log("❌ Socket disconnected"); });
      socket.on("userOnline", (data) => setOnlineUsers((prev) => [...prev.filter((u) => u.userId !== data.userId), data]));
      socket.on("userOffline", (data) => setOnlineUsers((prev) => prev.filter((u) => u.userId !== data.userId)));
      socket.on("connect_error", (err) => console.error("Socket error:", err.message));

      socketRef.current = socket;

      return () => {
        socket.disconnect();
        socketRef.current = null;
        setIsConnected(false);
      };
    }
  }, [isAuthenticated, getToken]);

  const joinRoom = (roomId) => socketRef.current?.emit("joinRoom", { roomId });
  const leaveRoom = (roomId) => socketRef.current?.emit("leaveRoom", { roomId });
  const sendMessage = (roomId, content) => socketRef.current?.emit("sendMessage", { roomId, content });
  const emitTyping = (roomId) => socketRef.current?.emit("typing", { roomId });
  const emitStopTyping = (roomId) => socketRef.current?.emit("stopTyping", { roomId });
  const onEvent = (event, cb) => socketRef.current?.on(event, cb);
  const offEvent = (event, cb) => socketRef.current?.off(event, cb);

  return (
    <SocketContext.Provider value={{ socket: socketRef.current, isConnected, onlineUsers, joinRoom, leaveRoom, sendMessage, emitTyping, emitStopTyping, onEvent, offEvent }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error("useSocket must be used within SocketProvider");
  return ctx;
};
