import { Router, Request, Response } from "express";
import verifyToken from "../middleware/verifyToken";
import prisma from "../prismaCliente";

const router = Router();

/**
 * ABRIR CAIXA
 * POST /cashbox/open
 */
router.post("/open", verifyToken, async (req: Request, res: Response) => {
  try {
    const { initialCash } = req.body;
    const userId = (req as any).user.id;

    // já existe caixa aberto?
    const openCash = await prisma.cashbox.findFirst({
      where: { closedAt: null },
    });

    if (openCash) {
      return res.status(400).json({ error: "Já existe um caixa aberto." });
    }

    const cashbox = await prisma.cashbox.create({
      data: {
        initialCash: Number(initialCash) || 0,
        userId,
      },
    });

    return res.status(201).json({
      message: "Caixa aberto com sucesso.",
      cashbox,
    });
  } catch (error) {
    console.error("Erro ao abrir caixa:", error);
    return res.status(500).json({ error: "Erro ao abrir caixa." });
  }
});

/**
 * SANGRIA (retirada)
 * POST /cashbox/sangria
 */
router.post("/sangria", verifyToken, async (req: Request, res: Response) => {
  try {
    const { amount, description } = req.body;

    const cashbox = await prisma.cashbox.findFirst({
      where: { closedAt: null },
    });

    if (!cashbox) {
      return res.status(400).json({ error: "Nenhum caixa aberto." });
    }

    const movement = await prisma.cashMovement.create({
      data: {
        cashboxId: cashbox.id,
        type: "SANGRIA",
        amount: -Math.abs(amount),
        description: description || "Sangria",
      },
    });

    return res.status(201).json({
      message: "Sangria registrada.",
      movement,
    });
  } catch (error) {
    console.error("Erro ao registrar sangria:", error);
    return res.status(500).json({ error: "Erro ao registrar sangria." });
  }
});

/**
 * SUPRIMENTO (entrada extra)
 * POST /cashbox/suprimento
 */
router.post("/suprimento", verifyToken, async (req: Request, res: Response) => {
  try {
    const { amount, description } = req.body;

    const cashbox = await prisma.cashbox.findFirst({
      where: { closedAt: null },
    });

    if (!cashbox) {
      return res.status(400).json({ error: "Nenhum caixa aberto." });
    }

    const movement = await prisma.cashMovement.create({
      data: {
        cashboxId: cashbox.id,
        type: "SUPRIMENTO",
        amount: Math.abs(amount),
        description: description || "Suprimento",
      },
    });

    return res.status(201).json({
      message: "Suprimento registrado.",
      movement,
    });
  } catch (error) {
    console.error("Erro ao registrar suprimento:", error);
    return res.status(500).json({ error: "Erro ao registrar suprimento." });
  }
});

/**
 * FECHAR CAIXA
 * POST /cashbox/close
 */
router.post("/close", verifyToken, async (req: Request, res: Response) => {
  try {
    const cashbox = await prisma.cashbox.findFirst({
      where: { closedAt: null },
      include: { movements: true },
    });

    if (!cashbox) {
      return res.status(400).json({ error: "Nenhum caixa aberto." });
    }

    // soma tudo
    const totalMovements = cashbox.movements.reduce(
      (acc, m) => acc + m.amount,
      cashbox.initialCash
    );

    const closed = await prisma.cashbox.update({
      where: { id: cashbox.id },
      data: {
        closedAt: new Date(),
        finalCash: totalMovements,
      },
    });

    return res.status(200).json({
      message: "Caixa fechado com sucesso.",
      closed,
    });
  } catch (error) {
    console.error("Erro ao fechar caixa:", error);
    return res.status(500).json({ error: "Erro ao fechar caixa." });
  }
});

/**
 * VER CAIXA ABERTO / DETALHES
 * GET /cashbox/open
 */
router.get("/open", verifyToken, async (_req: Request, res: Response) => {
  try {
    const cashbox = await prisma.cashbox.findFirst({
      where: { closedAt: null },
      include: { movements: true, user: true },
    });

    if (!cashbox) {
      return res.status(404).json({ error: "Nenhum caixa aberto." });
    }

    return res.json(cashbox);
  } catch (error) {
    console.error("Erro ao buscar caixa:", error);
    return res.status(500).json({ error: "Erro ao buscar caixa." });
  }
});

export default router;
