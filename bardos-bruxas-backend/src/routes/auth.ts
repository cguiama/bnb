import { Router, Request, Response } from "express";
import { register, login } from "../controllers/authController";
import verifyToken from "../middleware/verifyToken";
import prisma from "../prismaCliente";

const router = Router();

router.post("/register", register);
router.post("/login", login);

// ✅ Rota protegida: retorna dados do usuário logado
router.get("/me", verifyToken, async (req: Request, res: Response) => {
  try {
    const userData = (req as any).user;

    const user = await prisma.user.findUnique({
      where: { id: userData.id },
      select: { id: true, name: true, email: true, createdAt: true },
    });

    if (!user) return res.status(404).json({ error: "Usuário não encontrado" });

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "Erro ao obter informações do usuário" });
  }
});

export default router;
