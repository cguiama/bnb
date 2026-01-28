import { Router } from "express";
import {
  criarCliente,
  listarClientes,
  buscarClientePorId,
  atualizarCliente,
  excluirCliente,
} from "../controllers/clienteController";
import authMiddleware from "../middleware/authMiddleware";

const router = Router();

/* ======================================================
   📌 ROTAS DE CLIENTES
   Prefixo deve ser usado no index.ts: app.use("/clientes", clientesRoutes)
====================================================== */

// Listar todos os clientes → GET /clientes
router.get("/", authMiddleware, listarClientes);

// Buscar cliente pelo ID → GET /clientes/:id
router.get("/:id", authMiddleware, buscarClientePorId);

// Criar novo cliente → POST /clientes
router.post("/", authMiddleware, criarCliente);

// Atualizar cliente → PUT /clientes/:id
router.put("/:id", authMiddleware, atualizarCliente);

// Excluir cliente → DELETE /clientes/:id
router.delete("/:id", authMiddleware, excluirCliente);

export default router;
