import { Request, Response } from "express";
import prisma from "../prismaCliente"; // ✅ Usa o mesmo prisma que já funciona em clientes

/* =============================
   📌 LISTAR TODOS OS PRODUTOS
============================= */
export const getProducts = async (req: Request, res: Response) => {
  try {
    const produtos = await prisma.product.findMany({
      orderBy: { name: "asc" },
    });

    return res.json(produtos);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erro ao listar produtos" });
  }
};

/* =============================
   📌 CRIAR UM PRODUTO
============================= */

export const createProduct = async (req: Request, res: Response) => {
  try {
    const { name, price, stock, image } = req.body;

    // validação mínima
    if (!name || price === undefined || price === null) {
      return res.status(400).json({ error: "Nome e preço são obrigatórios" });
    }

    // normaliza / converte tipos
    const precoNumber = Number(price);
    if (Number.isNaN(precoNumber)) {
      return res.status(400).json({ error: "Preço inválido" });
    }

    const estoqueNumber =
      stock !== undefined && stock !== null ? Number(stock) : 0;
    if (stock !== undefined && Number.isNaN(estoqueNumber)) {
      return res.status(400).json({ error: "Stock inválido" });
    }

    // monta objeto de dados conforme o schema do Prisma
    const data: any = {
      name,
      price: precoNumber,
      stock: estoqueNumber, // ↳ **adicionado** para evitar o erro
    };

    // se seu schema tem 'image' (String?), adiciona só se existir
    if (image) data.image = image;

    const novoProduto = await prisma.product.create({
      data,
    });

    return res.status(201).json(novoProduto);
  } catch (error: any) {
    console.error(error);
    // se for erro de constraint do prisma (ex: unique), manda detalhe
    return res
      .status(500)
      .json({ error: "Erro ao criar produto", detail: error?.message });
  }
};

/* =============================
   📌 BUSCAR PRODUTO POR ID
============================= */
export const getProductById = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

    const produto = await prisma.product.findUnique({
      where: { id },
    });

    if (!produto) {
      return res.status(404).json({ error: "Produto não encontrado" });
    }

    return res.json(produto);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erro ao buscar produto" });
  }
};

/* =============================
   📌 ATUALIZAR PRODUTO
============================= */
export const updateProduct = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    const { name, price, stock, image } = req.body;

    const data: any = {};
    if (name) data.name = name;
    if (price !== undefined) {
      const precoNumber = Number(price);
      if (Number.isNaN(precoNumber))
        return res.status(400).json({ error: "Preço inválido" });
      data.price = precoNumber;
    }
    if (stock !== undefined) {
      const estoqueNumber = Number(stock);
      if (Number.isNaN(estoqueNumber))
        return res.status(400).json({ error: "Stock inválido" });
      data.stock = estoqueNumber;
    }
    if (image !== undefined) data.image = image;

    const atualizado = await prisma.product.update({
      where: { id },
      data,
    });

    return res.json(atualizado);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erro ao atualizar produto" });
  }
};

/* =============================
   📌 EXCLUIR PRODUTO
============================= */
export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

    await prisma.product.delete({
      where: { id },
    });

    return res.json({ message: "Produto removido com sucesso" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erro ao excluir produto" });
  }
};
