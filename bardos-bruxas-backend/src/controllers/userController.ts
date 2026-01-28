// src/controllers/userController.ts
import { Request, Response } from "express";
import prisma from "../prismaCliente";
import bcrypt from "bcryptjs";

/* ===========================
    LISTAR TODOS
=========================== */
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    return res.json(users);
  } catch (error) {
    console.error("Erro ao listar usuários:", error);
    return res.status(500).json({ error: "Erro interno ao listar usuários" });
  }
};

/* ===========================
    BUSCAR POR ID
=========================== */
export const getUserById = async (req: Request, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: { id: true, name: true, email: true, role: true },
    });

    if (!user) return res.status(404).json({ error: "Usuário não encontrado" });

    return res.json(user);
  } catch (error) {
    console.error("Erro ao buscar usuário:", error);
    return res.status(500).json({ error: "Erro interno ao buscar usuário" });
  }
};

/* ===========================
    CRIAR USUÁRIO
=========================== */
export const createUser = async (req: Request, res: Response) => {
  try {
    const { name, email, password, role } = req.body;

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return res.status(400).json({ error: "E-mail já está em uso" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashed,
        role: role || "vendedor",
      },
    });

    return res.status(201).json(user);
  } catch (error) {
    console.error("Erro ao criar usuário:", error);
    return res.status(500).json({ error: "Erro interno ao criar usuário" });
  }
};

/* ===========================
    EDITAR USUÁRIO
=========================== */
export const updateUser = async (req: Request, res: Response) => {
  try {
    const { name, email, password, role } = req.body;

    const data: any = { name, email, role };

    if (password) {
      data.password = await bcrypt.hash(password, 10);
    }

    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data,
    });

    return res.json(updated);
  } catch (error) {
    console.error("Erro ao atualizar usuário:", error);
    return res.status(500).json({ error: "Erro interno ao atualizar usuário" });
  }
};

/* ===========================
    DELETAR USUÁRIO
=========================== */
export const deleteUser = async (req: Request, res: Response) => {
  try {
    await prisma.user.delete({ where: { id: req.params.id } });

    return res.json({ message: "Usuário removido com sucesso" });
  } catch (error) {
    console.error("Erro ao deletar usuário:", error);
    return res.status(500).json({ error: "Erro interno ao deletar usuário" });
  }
};
