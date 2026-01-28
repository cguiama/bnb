// src/socket.ts
import { Server as HttpServer } from "http";
import { Server, Socket } from "socket.io";

let io: Server | null = null;

/**
 * Inicializa o socket.io e devolve a instância
 */
export function initSocket(server: HttpServer) {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
    transports: ["websocket", "polling"],
  });

  io.on("connection", (socket: Socket) => {
    console.log(`🔌 Socket conectado: ${socket.id}`);

    socket.on("joinClient", (clientId: string) => {
      if (!clientId) return;
      const room = `client:${clientId}`;
      socket.join(room);
      console.log(`🟢 ${socket.id} entrou na sala ${room}`);
    });

    socket.on("leaveClient", (clientId: string) => {
      if (!clientId) return;
      const room = `client:${clientId}`;
      socket.leave(room);
      console.log(`🔴 ${socket.id} saiu da sala ${room}`);
    });

    socket.on("disconnect", (reason) => {
      console.log(`⚠️ Socket desconectado: ${socket.id} — ${reason}`);
    });
  });

  return io;
}

/**
 * Envia evento de atualização de carrinho para todos os dispositivos
 * conectados ao mesmo cliente.
 */
export function emitCartUpdate(clientId: string, payload?: any) {
  if (!io) {
    console.error("❌ Socket.IO não inicializado!");
    return;
  }

  const room = `client:${clientId}`;
  io.to(room).emit("cartUpdated", payload);

  console.log(`📢 Enviado cartUpdated para sala ${room}`);
}
