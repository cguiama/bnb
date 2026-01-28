import { Router } from "express";
import bcrypt from "bcryptjs";
import prisma from "../prismaCliente";

const router = Router();

/**
 * ⚠️ ROTA TEMPORÁRIA — APENAS PARA CRIAR O PRIMEIRO ADMIN
 * POST /criar-admin
 */
router.post("/criar-admin", async (req, res) => {
  try {
    const email = "admin@admin.com";
    const password = "123456";

    // Verificar se já existe
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return res.status(400).json({ error: "O admin já existe!" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const admin = await prisma.user.create({
      data: {
        name: "Administrador",
        email,
        password: hashed,
        role: "admin",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    return res.json({
      message: "Administrador criado com sucesso!",
      login: {
        email,
        password,
      },
      admin,
    });
  } catch (error) {
    console.error("Erro ao criar admin:", error);
    return res.status(500).json({ error: "Erro interno" });
  }
});

export default router;
