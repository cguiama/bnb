// src/routes/stockRoutes.ts
import { Router, Request, Response } from "express";
import verifyToken from "../middleware/verifyToken";
import prisma from "../prismaCliente";

const router = Router();

/**
 * ============================================================
 * GET /products
 * Lista produtos com filtros
 * ============================================================
 */
router.get("/products", verifyToken, async (req: Request, res: Response) => {
  try {
    const search = String(req.query.search || "").trim();
    const low = req.query.low === "true";

    const where: any = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { sku: { contains: search, mode: "insensitive" } },
        { barcode: { contains: search, mode: "insensitive" } },
      ];
    }

    if (low) {
      where.stock = { lte: 5 };
    }

    const products = await prisma.product.findMany({
      where,
      orderBy: { name: "asc" },
      take: 1000,
    });

    return res.json({ data: products });
  } catch (err) {
    console.error("ERRO GET /products:", err);
    return res.status(500).json({ error: "Erro ao buscar produtos" });
  }
});

/**
 * ============================================================
 * GET /movements
 * Movimentações de estoque
 * ============================================================
 */
router.get("/movements", verifyToken, async (req: Request, res: Response) => {
  try {
    const productId = req.query.productId
      ? String(req.query.productId)
      : undefined;
    const limit = Number(req.query.limit ?? 50);
    const page = Math.max(Number(req.query.page ?? 1), 1);

    const where: any = {};
    if (productId) where.productId = productId;

    const [total, movements] = await Promise.all([
      prisma.stockMovement.count({ where }),
      prisma.stockMovement.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: { product: true },
      }),
    ]);

    res.json({
      data: movements,
      meta: { total, page, limit, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error("ERRO GET /movements:", err);
    res.status(500).json({ error: "Erro ao buscar movimentações" });
  }
});

/**
 * ============================================================
 * POST /move
 * Movimentação de estoque
 * ============================================================
 */
router.post("/move", verifyToken, async (req: Request, res: Response) => {
  try {
    const { productId, quantity, type } = req.body;

    if (!productId || !Number.isFinite(quantity)) {
      return res
        .status(400)
        .json({ error: "productId e quantity são obrigatórios" });
    }

    if (quantity <= 0) {
      return res
        .status(400)
        .json({ error: "quantity deve ser maior que zero" });
    }

    const result = await prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({ where: { id: productId } });
      if (!product) throw new Error("Produto não encontrado");

      let delta = 0;

      switch (type) {
        case "SALE":
          delta = -Math.floor(quantity);
          break;
        case "RESTOCK":
        case "RETURN":
          delta = Math.floor(quantity);
          break;
        case "ADJUST":
          delta = Math.floor(quantity);
          break;
      }

      const newStock = (product.stock ?? 0) + delta;

      const movement = await tx.stockMovement.create({
        data: { productId, quantity: Math.abs(quantity), type },
      });

      await tx.product.update({
        where: { id: productId },
        data: { stock: newStock },
      });

      return { movement, newStock };
    });

    res.json({ success: true, ...result });
  } catch (err: any) {
    console.error("ERRO POST /move:", err);
    res
      .status(500)
      .json({ error: err.message ?? "Erro ao movimentar estoque" });
  }
});

/**
 * ============================================================
 * POST /adjust
 * Ajuste direto de estoque
 * ============================================================
 */
router.post("/adjust", verifyToken, async (req: Request, res: Response) => {
  try {
    const { productId, newStock } = req.body;

    if (!productId || !Number.isFinite(newStock)) {
      return res
        .status(400)
        .json({ error: "productId e newStock são obrigatórios" });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({ where: { id: productId } });
      if (!product) throw new Error("Produto não encontrado");

      const delta = Math.floor(newStock) - (product.stock ?? 0);

      await tx.stockMovement.create({
        data: { productId, quantity: Math.abs(delta), type: "ADJUST" },
      });

      return tx.product.update({
        where: { id: productId },
        data: { stock: Math.floor(newStock) },
      });
    });

    res.json({ success: true, product: updated });
  } catch (err: any) {
    console.error("ERRO POST /adjust:", err);
    res.status(500).json({ error: err.message ?? "Erro ao ajustar estoque" });
  }
});

export default router;
