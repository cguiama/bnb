// src/routes/salesRoutes.ts
import { Router, Request, Response } from "express";
import prisma from "../prismaCliente";
import verifyToken from "../middleware/verifyToken";
import { StockMoveType } from "@prisma/client";

const router = Router();

interface AuthRequest extends Request {
  user?: { id: string; name?: string; email?: string };
}

/**
 * POST /sales
 * Registra venda + baixa estoque + registra movimento + registra caixa
 */
router.post("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const { clienteId, items, paymentMethod } = req.body;
    const userId = req.user?.id;

    if (!userId)
      return res.status(401).json({ error: "Usuário não autenticado" });

    if (!paymentMethod)
      return res.status(400).json({ error: "paymentMethod é obrigatório" });

    let finalItems: any[] = [];

    // Itens enviados
    if (items && Array.isArray(items) && items.length > 0) {
      finalItems = items.map((it: any) => ({
        productId: it.productId,
        quantity: it.quantity,
        price: it.price,
      }));
    } else {
      // Usar carrinho
      if (!clienteId)
        return res.status(400).json({
          error: "clienteId obrigatório quando não envia items",
        });

      const cart = await prisma.cart.findUnique({
        where: { clienteId },
        include: { items: { include: { product: true } } },
      });

      if (!cart || !cart.items.length)
        return res.status(400).json({ error: "Carrinho vazio" });

      finalItems = cart.items.map((ci) => ({
        productId: ci.productId,
        quantity: ci.quantity,
        price: ci.product?.price ?? 0,
      }));
    }

    if (!finalItems.length)
      return res.status(400).json({ error: "Nenhum item para venda" });

    const total = finalItems.reduce(
      (acc, it) => acc + it.price * it.quantity,
      0
    );

    // Cria venda
    const sale = await prisma.sale.create({
      data: {
        total,
        userId,
        clienteId: clienteId || null,
        paymentMethod,
        items: {
          create: finalItems.map((it) => ({
            productId: it.productId,
            quantity: it.quantity,
            price: it.price,
          })),
        },
      },
      include: { items: true },
    });

    // ========= 🔥 BAIXA DE ESTOQUE REAL ==========
    await Promise.all(
      finalItems.map(async (it) => {
        const product = await prisma.product.findUnique({
          where: { id: it.productId },
        });

        if (!product) return;

        const newStock = (product.stock ?? 0) - it.quantity;

        // Movimento de estoque
        await prisma.stockMovement.create({
          data: {
            productId: it.productId,
            quantity: it.quantity,
            type: StockMoveType.SALE,
          },
        });

        // Atualiza estoque
        await prisma.product.update({
          where: { id: it.productId },
          data: { stock: newStock },
        });
      })
    );

    // Registrar no caixa
    const cashbox = await prisma.cashbox.findFirst({
      where: { closedAt: null },
    });

    if (cashbox) {
      await prisma.cashMovement.create({
        data: {
          cashboxId: cashbox.id,
          type: "SALE",
          amount: total,
          description: `Venda ${sale.id}`,
        },
      });
    }

    // Limpar carrinho
    if (clienteId) {
      const cart = await prisma.cart.findUnique({ where: { clienteId } });
      if (cart) {
        await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
      }
    }

    return res
      .status(201)
      .json({ message: "Venda registrada com sucesso", sale });
  } catch (err) {
    console.error("Erro ao registrar venda:", err);
    return res.status(500).json({ error: "Erro interno ao registrar venda" });
  }
});

export default router;
