import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import http from "http"; // ⬅ IMPORTANTE
import { initSocket } from "./socket"; // ⬅ IMPORTANTE

import authRoutes from "./routes/auth";
import userRoutes from "./routes/userRoutes";
import clientesRoutes from "./routes/clientesRoutes";
import produtosRoutes from "./routes/product";
import createAdminRoute from "./routes/createAdminRoute";
import cartRoutes from "./routes/cartRoutes";
import salesRoutes from "./routes/salesRoutes";
import reportRoutes from "./routes/reportRoutes";
import stockRoutes from "./routes/stockRoutes";

dotenv.config();

const app = express();
const server = http.createServer(app); // ⬅ AGORA usamos servidor HTTP

app.use(cors({ origin: "*" }));
app.use(express.json());

/* ROTAS */
app.use("/auth", authRoutes);
app.use("/clientes", clientesRoutes);
app.use("/produtos", produtosRoutes);
app.use("/usuarios", userRoutes);
app.use("/", createAdminRoute);
app.use("/cart", cartRoutes);
app.use("/sales", salesRoutes);
app.use("/reports", reportRoutes);
app.use("/stock", stockRoutes);

app.get("/health", (req, res) => res.json({ ok: true }));

/* ⬅ AQUI INICIALIZA O SOCKET.IO */
initSocket(server);

/* START */
const port = Number(process.env.PORT) || 3333;
server.listen(port, "0.0.0.0", () => {
  console.log(`API rodando na porta ${port} 🚀`);
});
