// src/hooks/useSocket.ts
import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { eventBus } from "../utils/eventBus";

interface UseSocketProps {
  clientId?: string;
  onCartUpdated?: (payload?: any) => void; // ✔ callback opcional
}

export function useSocket({ clientId, onCartUpdated }: UseSocketProps) {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (socketRef.current) return;

    const backendUrl = import.meta.env.VITE_API_URL || "http://localhost:3333";

    const socket = io(backendUrl, {
      transports: ["websocket", "polling"], // fallback
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1500,
      timeout: 8000,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("⚡ SOCKET conectado:", socket.id);
      if (clientId) socket.emit("joinClient", clientId);
    });

    socket.on("connect_error", (err) => {
      console.warn("⚠ Erro conectar socket:", err.message);
      eventBus.emit("forceReloadCart"); // fallback
    });

    socket.on("disconnect", (reason) => {
      console.warn("⚠ SOCKET desconectado:", reason);
      eventBus.emit("forceReloadCart");
    });

    socket.on("cartUpdated", (payload) => {
      console.log("📢 Recebido cartUpdated", payload);

      // ✔ dispara callback se enviado
      if (onCartUpdated) onCartUpdated(payload);

      // ✔ sempre dispara global
      eventBus.emit("cartUpdated", payload);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  // joinClient quando mudar cliente
  useEffect(() => {
    const socket = socketRef.current;
    if (socket && clientId) {
      socket.emit("joinClient", clientId);
    }
  }, [clientId]);

  return { socket: socketRef.current };
}
