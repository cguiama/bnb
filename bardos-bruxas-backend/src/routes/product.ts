import { Router } from "express";
import {
  getProducts,
  createProduct,
  getProductById,
  updateProduct,
  deleteProduct,
} from "../controllers/productController";
import authMiddleware from "../middleware/authMiddleware";

const router = Router();

/* ==========================================================
   📌 ROTAS DE PRODUTOS — PADRONIZADAS COM MODELO FINAL
   Todas as rotas exigem autenticação via JWT.
   Agora compatível com:
   - id, name, price
   - stock, category, image
   - sku, barcode, description
   - createdAt
========================================================== */

// 📌 GET /produtos
// Lista de produtos (com paginação opcional via ?page=&limit=)
router.get("/", authMiddleware, getProducts);

// 📌 POST /produtos
// Criação de produto
router.post("/", authMiddleware, createProduct);

// 📌 GET /produtos/:id
// Retorna um produto específico
router.get("/:id", authMiddleware, getProductById);

// 📌 PUT /produtos/:id
// Atualização completa ou parcial
router.put("/:id", authMiddleware, updateProduct);

// 📌 DELETE /produtos/:id
// Exclusão lógica ou física (conforme o controller)
router.delete("/:id", authMiddleware, deleteProduct);

export default router;
