// src/routes/userRoutes.ts
import { Router } from "express";
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} from "../controllers/userController";

import verifyToken from "../middleware/verifyToken";

const router = Router();

/* Todas as rotas de usuários são protegidas */
router.use(verifyToken);

/* Listar todos */
router.get("/", getAllUsers);

/* Buscar 1 usuário */
router.get("/:id", getUserById);

/* Criar usuário */
router.post("/", createUser);

/* Editar usuário */
router.put("/:id", updateUser);

/* Excluir usuário */
router.delete("/:id", deleteUser);

export default router;
