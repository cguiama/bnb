import { Request, Response } from "express";
import prisma from "../prismaCliente";

/* ============================================================
   📌 CRIAR CLIENTE
============================================================ */
export const criarCliente = async (req: Request, res: Response) => {
  try {
    const { nome, cpf, telefone } = req.body;

    if (!nome) {
      return res.status(400).json({ error: "O nome é obrigatório." });
    }

    const novo = await prisma.cliente.create({
      data: { nome, cpf, telefone },
    });

    return res.json(novo);
  } catch (error) {
    console.error("❌ Erro ao criar cliente:", error);
    return res.status(500).json({ error: "Erro interno ao criar cliente." });
  }
};

/* ============================================================
   📌 LISTAR CLIENTES
============================================================ */
export const listarClientes = async (req: Request, res: Response) => {
  try {
    const clientes = await prisma.cliente.findMany({
      orderBy: { nome: "asc" },
    });

    return res.json(clientes);
  } catch (error) {
    console.error("❌ Erro ao listar clientes:", error);
    return res.status(500).json({ error: "Erro interno ao listar clientes." });
  }
};

/* ============================================================
   📌 BUSCAR CLIENTE POR ID
============================================================ */
export const buscarClientePorId = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const cliente = await prisma.cliente.findUnique({
      where: { id },
    });

    if (!cliente) {
      return res.status(404).json({ error: "Cliente não encontrado." });
    }

    return res.json(cliente);
  } catch (error) {
    console.error("❌ Erro ao buscar cliente:", error);
    return res.status(500).json({ error: "Erro ao buscar cliente." });
  }
};

/* ============================================================
   📌 ATUALIZAR CLIENTE
============================================================ */
export const atualizarCliente = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { nome, cpf, telefone } = req.body;

    const existe = await prisma.cliente.findUnique({ where: { id } });
    if (!existe) {
      return res.status(404).json({ error: "Cliente não encontrado." });
    }

    const atualizado = await prisma.cliente.update({
      where: { id },
      data: { nome, cpf, telefone },
    });

    return res.json(atualizado);
  } catch (error) {
    console.error("❌ Erro ao atualizar cliente:", error);
    return res.status(500).json({ error: "Erro ao atualizar cliente." });
  }
};

/* ============================================================
   📌 EXCLUIR CLIENTE
============================================================ */
export const excluirCliente = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const existe = await prisma.cliente.findUnique({ where: { id } });
    if (!existe) {
      return res.status(404).json({ error: "Cliente não encontrado." });
    }

    await prisma.cliente.delete({ where: { id } });

    return res.json({ message: "Cliente excluído com sucesso." });
  } catch (error) {
    console.error("❌ Erro ao excluir cliente:", error);
    return res.status(500).json({ error: "Erro ao excluir cliente." });
  }
};
