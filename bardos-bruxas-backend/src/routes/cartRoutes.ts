// src/routes/cartRoutes.ts
import { Router, Request, Response } from "express";
import prisma from "../prismaCliente";
import verifyToken from "../middleware/verifyToken";
import { emitCartUpdate } from "../socket"; // 🔥 TEMPO REAL

const router = Router();

/**
 * GET /cart/:clienteId
 */
router.get("/:clienteId", verifyToken, async (req: Request, res: Response) => {
  try {
    const clienteId = req.params.clienteId;

    const cart = await prisma.cart.findUnique({
      where: { clienteId },
      include: { items: { include: { product: true } } },
    });

    if (!cart) {
      return res.json({ id: null, clienteId, items: [], total: 0 });
    }

    const total = cart.items.reduce(
      (acc, it) => acc + (it.product?.price ?? 0) * it.quantity,
      0
    );

    return res.json({ ...cart, total });
  } catch (err) {
    console.error("Erro buscar carrinho:", err);
    return res.status(500).json({ error: "Erro ao buscar carrinho" });
  }
});

/**
 * POST /cart/add
 */
router.post("/add", verifyToken, async (req: Request, res: Response) => {
  try {
    const { clienteId, productId } = req.body;

    if (!clienteId || !productId)
      return res.status(400).json({ error: "clienteId e productId obrigatórios" });

    const cliente = await prisma.cliente.findUnique({ where: { id: clienteId } });
    if (!cliente) return res.status(404).json({ error: "Cliente não encontrado" });

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) return res.status(404).json({ error: "Produto não encontrado" });

    let cart = await prisma.cart.findUnique({ where: { clienteId } });
    if (!cart) {
      cart = await prisma.cart.create({ data: { clienteId } });
    }

    const existing = await prisma.cartItem.findFirst({
      where: { cartId: cart.id, productId },
    });

    // já existe → mantém 1 unidade e emite realtime
    if (existing) {
      const full = await prisma.cart.findUnique({
        where: { id: cart.id },
        include: { items: { include: { product: true } } },
      });

      const total =
        full?.items.reduce(
          (a, it) => a + (it.product?.price ?? 0) * it.quantity,
          0
        ) ?? 0;

      emitCartUpdate(clienteId, { cart: full }); // 🔥 realtime

      return res.json({ updated: false, cart: full, total });
    }

    // cria item no carrinho
    await prisma.cartItem.create({
      data: { cartId: cart.id, productId, quantity: 1 },
    });

    const updated = await prisma.cart.findUnique({
      where: { id: cart.id },
      include: { items: { include: { product: true } } },
    });

    const total =
      updated?.items.reduce(
        (a, it) => a + (it.product?.price ?? 0) * it.quantity,
        0
      ) ?? 0;

    emitCartUpdate(clienteId, { cart: updated }); // 🔥 realtime

    return res.json({ updated: true, cart: updated, total });
  } catch (err) {
    console.error("Erro adicionar ao carrinho:", err);
    return res.status(500).json({ error: "Erro ao adicionar ao carrinho" });
  }
});

/**
 * PUT /cart/item/update
 */
router.put("/item/update", verifyToken, async (req: Request, res: Response) => {
  try {
    const { itemId, quantity } = req.body;

    if (!itemId || typeof quantity !== "number" || quantity < 1)
      return res.status(400).json({ error: "itemId e quantity válidos obrigatórios" });

    const updatedItem = await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
      include: { product: true },
    });

    const cart = await prisma.cart.findUnique({
      where: { id: updatedItem.cartId },
      include: { items: { include: { product: true } } },
    });

    const clienteId = cart!.clienteId;

    const total =
      cart?.items.reduce(
        (a, it) => a + (it.product?.price ?? 0) * it.quantity,
        0
      ) ?? 0;

    emitCartUpdate(clienteId, { cart }); // 🔥 realtime

    return res.json({ item: updatedItem, cart, total });
  } catch (err) {
    console.error("Erro atualizar item:", err);
    return res.status(500).json({ error: "Erro ao atualizar item" });
  }
});

/**
 * DELETE /cart/item/:id
 */
router.delete("/item/:id", verifyToken, async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

    const existing = await prisma.cartItem.findUnique({
      where: { id },
      include: { cart: true },
    });

    if (!existing) return res.status(404).json({ error: "Item não encontrado" });

    const clienteId = existing.cart.clienteId;

    await prisma.cartItem.delete({ where: { id } });

    const cart = await prisma.cart.findUnique({
      where: { clienteId },
      include: { items: { include: { product: true } } },
    });

    emitCartUpdate(clienteId, { cart }); // 🔥 realtime

    return res.json({ removed: true });
  } catch (err) {
    console.error("Erro remover item:", err);
    return res.status(500).json({ error: "Erro ao remover item" });
  }
});

/**
 * DELETE /cart/clear/:clienteId
 */
router.delete("/clear/:clienteId", verifyToken, async (req: Request, res: Response) => {
  try {
    const clienteId = req.params.clienteId;

    const cart = await prisma.cart.findUnique({ where: { clienteId } });

    if (cart) {
      await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    }

    emitCartUpdate(clienteId, { cart: [] }); // 🔥 realtime

    return res.json({ ok: true });
  } catch (err) {
    console.error("Erro limpar carrinho:", err);
    return res.status(500).json({ error: "Erro ao limpar carrinho" });
  }
});

export default router;
