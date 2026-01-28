// src/routes/reportRoutes.ts
import { Router, Request, Response } from "express";
import verifyToken from "../middleware/verifyToken";
import prisma from "../prismaCliente";
import puppeteer from "puppeteer";

const router = Router();

/* ============================================================
   PARSE DE PERÍODO - AJUSTE CORRETO DE HORÁRIO BR
============================================================ */
function parsePeriod(q: Request["query"]) {
  const rawFrom = String(q.from || "").trim();
  const rawTo = String(q.to || "").trim();

  let from: Date | null = null;
  let to: Date | null = null;

  if (rawFrom) from = new Date(`${rawFrom}T00:00:00`);
  if (rawTo) to = new Date(`${rawTo}T23:59:59`);

  return { from, to };
}

/* ============================================================
   HELPERS
============================================================ */
/**
 * Garante formato dd/mm/yyyy mesmo se input for Date ou string ISO.
 */
function formatDateBR(value: Date | string | null | undefined) {
  if (!value) return "—";
  const d = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(d.getTime())) return "—";
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

/* ============================================================
   FUNÇÃO: PDF MODELO COMERCIAL ✔ (MODELO 3)
   usa formatDateBR para garantir dd/mm/yyyy no período
============================================================ */
function buildReportHtmlComercial(data: any) {
  const { period, sales, ranking, totalVendido, generatedAt } = data;

  const fromStr = formatDateBR(period.from);
  const toStr = formatDateBR(period.to);

  const salesHtml = sales
    .map((s: any) => {
      const itemsHtml = (s.items || [])
        .map(
          (i: any) => `
        <tr>
          <td>${i.product?.name ?? "Produto removido"}</td>
          <td style="text-align:center;">${i.quantity}</td>
          <td style="text-align:right;">R$ ${Number(i.price ?? 0).toFixed(
            2
          )}</td>
          <td style="text-align:right;">R$ ${(
            Number(i.price ?? 0) * Number(i.quantity ?? 0)
          ).toFixed(2)}</td>
        </tr>`
        )
        .join("");

      return `
        <div class="card">
          <div class="linha-topo">
            <span><b>Venda:</b> ${s.id}</span>
            <span><b>Valor:</b> R$ ${Number(s.total ?? 0).toFixed(2)}</span>
          </div>
          <div class="linha-topo">
            <span><b>Data:</b> ${new Date(s.createdAt).toLocaleString(
              "pt-BR"
            )}</span>
            <span><b>Operador:</b> ${s.user?.name ?? "—"}</span>
          </div>
          <div><b>Cliente:</b> ${s.cliente?.nome ?? "—"}</div>

          <table class="items">
            <thead>
              <tr>
                <th>Produto</th>
                <th style="width:80px;">Qtd</th>
                <th style="width:120px;">Unit.</th>
                <th style="width:120px;">Total</th>
              </tr>
            </thead>
            <tbody>${itemsHtml}</tbody>
          </table>
        </div>`;
    })
    .join("");

  const rankingHtml = (ranking || [])
    .map(
      (r: any) => `
        <tr>
          <td>${r.productName}</td>
          <td style="text-align:center;">${r.quantity}</td>
          <td style="text-align:right;">R$ ${Number(r.revenue ?? 0).toFixed(
            2
          )}</td>
        </tr>`
    )
    .join("");

  return `
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          body { font-family: Arial, Helvetica, sans-serif; padding: 20px; background: #f8f8f8; color: #111; }
          h1 { color: #0b74b8; margin-bottom: 6px; }
          .meta { margin-bottom: 12px; color: #333; }
          .card {
            background: #fff;
            border-radius: 8px;
            padding: 14px;
            margin-bottom: 18px;
            border: 1px solid #dedede;
          }
          .linha-topo { display:flex; justify-content:space-between; margin-bottom:6px; }
          table.items {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
          }
          table.items th {
            background: #e8f4ff;
            padding: 6px;
            border-bottom: 1px solid #ccc;
            text-align: left;
          }
          table.items td {
            padding: 6px;
            border-bottom: 1px solid #eee;
          }
          .ranking, .summary { margin-top: 18px; }
        </style>
      </head>
      <body>
        <h1>Relatório Comercial</h1>
        <div class="meta">
          <div><strong>Período:</strong> ${fromStr} — ${toStr}</div>
          <div><strong>Gerado em:</strong> ${new Date(
            generatedAt
          ).toLocaleString("pt-BR")}</div>
        </div>

        <h2>Vendas</h2>
        ${salesHtml || "<div>Nenhuma venda no período.</div>"}

        <h2 class="ranking">Ranking de Produtos</h2>
        <table style="width:100%; border-collapse: collapse;">
          <thead>
            <tr><th>Produto</th><th style="width:80px;">Qtd</th><th style="width:140px;">Total</th></tr>
          </thead>
          <tbody>${rankingHtml}</tbody>
        </table>

        <div class="summary">
          <h2>Total Vendido</h2>
          <p style="font-size:18px; font-weight:bold;">R$ ${Number(
            totalVendido ?? 0
          ).toFixed(2)}</p>
        </div>
      </body>
    </html>`;
}

/* ============================================================
   FUNÇÃO: PDF MODELO PADRÃO ✔
   também usa formatDateBR para período
============================================================ */
function buildReportHtmlPadrao(data: any) {
  const { period, sales, ranking, totalVendido, generatedAt } = data;

  const fromStr = formatDateBR(period.from);
  const toStr = formatDateBR(period.to);

  const salesRows = (sales || [])
    .map(
      (s: any) => `
      <tr>
        <td>${s.id}</td>
        <td style="text-align:right;">R$ ${Number(s.total ?? 0).toFixed(2)}</td>
        <td>${new Date(s.createdAt).toLocaleString("pt-BR")}</td>
        <td>${s.user?.name ?? "—"}</td>
        <td>${s.cliente?.nome ?? "—"}</td>
      </tr>`
    )
    .join("");

  const rankingRows = (ranking || [])
    .map(
      (r: any) => `
      <tr>
        <td>${r.productName}</td>
        <td style="text-align:center;">${r.quantity}</td>
        <td style="text-align:right;">R$ ${Number(r.revenue ?? 0).toFixed(
          2
        )}</td>
      </tr>`
    )
    .join("");

  return `
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          body { font-family: Arial, Helvetica, sans-serif; padding: 20px; color: #111; }
          h1 { margin-bottom: 6px; }
          .meta { margin-bottom: 12px; color: #333; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th, td { border: 1px solid #ccc; padding: 8px; }
          th { background: #eee; text-align: left; }
        </style>
      </head>
      <body>
        <h1>Relatório de Vendas</h1>

        <div class="meta">
          <div><strong>Período:</strong> ${fromStr} — ${toStr}</div>
          <div><strong>Gerado em:</strong> ${new Date(
            generatedAt
          ).toLocaleString("pt-BR")}</div>
        </div>

        <h2>Vendas</h2>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Valor</th>
              <th>Data</th>
              <th>Operador</th>
              <th>Cliente</th>
            </tr>
          </thead>
          <tbody>${salesRows}</tbody>
        </table>

        <h2>Produtos Mais Vendidos</h2>
        <table>
          <thead><tr><th>Produto</th><th>Qtd</th><th>Total</th></tr></thead>
          <tbody>${rankingRows}</tbody>
        </table>

        <h2>Total Vendido</h2>
        <p><strong>R$ ${Number(totalVendido ?? 0).toFixed(2)}</strong></p>
      </body>
    </html>
  `;
}

/* ============================================================
   ROTAS DE RELATÓRIO (com paymentMethod aplicado)
   Mantive sua implementação original — apenas adicionei o filtro
   paymentMethod e as correções de data no PDF.
============================================================ */

router.get("/sales", verifyToken, async (req: Request, res: Response) => {
  try {
    const { from, to } = parsePeriod(req.query);

    const where: any = {};
    if (req.query.clienteId) where.clienteId = String(req.query.clienteId);
    if (req.query.paymentMethod)
      where.paymentMethod = String(req.query.paymentMethod);

    if (from || to) {
      where.createdAt = {};
      if (from) where.createdAt.gte = from;
      if (to) where.createdAt.lte = to;
    }

    const totalAgg = await prisma.sale.aggregate({
      _sum: { total: true },
      where,
    });

    const sales = await prisma.sale.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        user: true,
        cliente: true,
        items: { include: { product: true } },
      },
    });

    const normalized = sales.map((v) => ({
      id: v.id,
      total: v.total,
      createdAt: v.createdAt,
      paymentMethod: v.paymentMethod,
      user: v.user,
      cliente: v.cliente,
      itens: v.items.map((i) => ({
        produto: i.product?.name ?? "Produto removido",
        quantidade: i.quantity,
        valorUnitario: i.price,
        valorTotal: i.price * i.quantity,
      })),
    }));

    return res.json({
      period: { from, to },
      totalVendido: totalAgg._sum.total ?? 0,
      count: normalized.length,
      sales: normalized,
    });
  } catch (err) {
    console.error("ERRO /reports/sales:", err);
    return res.status(500).json({ error: "Erro ao buscar vendas." });
  }
});

/* ============================================================
   🔥 DELETE /reports/clear
   Exclui APENAS os dados filtrados (cliente, pagamento, período)
============================================================ */
router.delete("/clear", verifyToken, async (req: Request, res: Response) => {
  try {
    const { from, to } = parsePeriod(req.query);

    // 🔒 PROTEÇÃO EXTRA — impede exclusão sem filtros
    if (!req.query.clienteId && !req.query.paymentMethod && !from && !to) {
      return res.status(400).json({
        error:
          "É obrigatório aplicar ao menos um filtro (cliente, pagamento ou período) para excluir dados.",
      });
    }

    // 🔹 Mesmo WHERE usado nos relatórios
    const where: any = {};

    if (req.query.clienteId) {
      where.clienteId = String(req.query.clienteId);
    }

    if (req.query.paymentMethod) {
      where.paymentMethod = String(req.query.paymentMethod);
    }

    if (from || to) {
      where.createdAt = {};
      if (from) where.createdAt.gte = from;
      if (to) where.createdAt.lte = to;
    }

    // 🔹 Buscar vendas que serão afetadas
    const sales = await prisma.sale.findMany({
      where,
      select: { id: true },
    });

    if (sales.length === 0) {
      return res.json({
        success: true,
        message: "Nenhuma venda encontrada para os filtros aplicados.",
      });
    }

    const saleIds = sales.map((s) => s.id);

    // 🔹 Ordem correta (FK)
    await prisma.saleItem.deleteMany({
      where: { saleId: { in: saleIds } },
    });

    await prisma.sale.deleteMany({
      where: { id: { in: saleIds } },
    });

    return res.json({
      success: true,
      message: `${saleIds.length} venda(s) excluída(s) com sucesso.`,
    });
  } catch (err) {
    console.error("ERRO /reports/clear:", err);
    return res.status(500).json({
      error: "Erro ao excluir dados filtrados.",
    });
  }
});

/* ============================================================
   GET /reports/sales-by-user
============================================================ */
router.get("/sales-by-user", verifyToken, async (req, res) => {
  try {
    const { from, to } = parsePeriod(req.query);

    const where: any = {};
    if (req.query.clienteId) where.clienteId = String(req.query.clienteId);
    if (req.query.paymentMethod)
      where.paymentMethod = String(req.query.paymentMethod);

    if (from || to) {
      where.createdAt = {};
      if (from) where.createdAt.gte = from;
      if (to) where.createdAt.lte = to;
    }

    const group = await prisma.sale.groupBy({
      by: ["userId"],
      _sum: { total: true },
      _count: { id: true },
      where,
      orderBy: { _sum: { total: "desc" } },
    });

    const data = await Promise.all(
      group.map(async (g) => {
        const user = await prisma.user.findUnique({
          where: { id: g.userId },
        });

        return {
          userId: g.userId,
          userName: user?.name ?? "—",
          totalVendido: g._sum.total ?? 0,
          vendasCount: g._count.id ?? 0,
        };
      })
    );

    return res.json({ period: { from, to }, data });
  } catch (err) {
    console.error("ERRO /reports/sales-by-user:", err);
    return res
      .status(500)
      .json({ error: "Erro ao gerar relatório por usuário." });
  }
});

/* ============================================================
   GET /reports/product-ranking
============================================================ */
router.get("/product-ranking", verifyToken, async (req: Request, res) => {
  try {
    const { from, to } = parsePeriod(req.query);
    const limit = Number(req.query.limit ?? 10);

    const whereSale: any = {};
    if (req.query.clienteId) whereSale.clienteId = String(req.query.clienteId);
    if (req.query.paymentMethod)
      whereSale.paymentMethod = String(req.query.paymentMethod);

    if (from || to) {
      whereSale.createdAt = {};
      if (from) whereSale.createdAt.gte = from;
      if (to) whereSale.createdAt.lte = to;
    }

    const sales = await prisma.sale.findMany({
      where: whereSale,
      select: { id: true },
    });

    if (sales.length === 0)
      return res.json({ period: { from, to }, limit, data: [] });

    const saleIds = sales.map((s) => s.id);

    const group = await prisma.saleItem.groupBy({
      by: ["productId"],
      where: { saleId: { in: saleIds } },
      _sum: { quantity: true, price: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: limit,
    });

    const data = await Promise.all(
      group.map(async (r) => {
        const product = await prisma.product.findUnique({
          where: { id: r.productId },
        });
        return {
          productId: r.productId,
          productName: product?.name ?? "Produto removido",
          quantitySold: r._sum.quantity ?? 0,
          revenue: r._sum.price ?? 0,
        };
      })
    );

    return res.json({ period: { from, to }, limit, data });
  } catch (err) {
    console.error("ERRO /reports/product-ranking:", err);
    return res.status(500).json({ error: "Erro ao gerar ranking." });
  }
});

/* ============================================================
   GET /reports/ticket-average
============================================================ */
router.get("/ticket-average", verifyToken, async (req: Request, res) => {
  try {
    const { from, to } = parsePeriod(req.query);

    const where: any = {};
    if (req.query.clienteId) where.clienteId = String(req.query.clienteId);
    if (req.query.paymentMethod)
      where.paymentMethod = String(req.query.paymentMethod);

    if (from || to) {
      where.createdAt = {};
      if (from) where.createdAt.gte = from;
      if (to) where.createdAt.lte = to;
    }

    const agg = await prisma.sale.aggregate({
      _sum: { total: true },
      _count: { id: true },
      where,
    });

    return res.json({
      period: { from, to },
      totalVendido: agg._sum.total ?? 0,
      vendasCount: agg._count.id ?? 0,
      ticketMedio:
        agg._count.id > 0 ? (agg._sum.total ?? 0) / agg._count.id : 0,
    });
  } catch (err) {
    console.error("ERRO /reports/ticket-average:", err);
    return res.status(500).json({ error: "Erro ao gerar ticket médio." });
  }
});

/* ============================================================
   GET /reports/pdf  → MANTIDO MODELO 3 OU PADRÃO
   IMPORTANTE: usa buildReportHtmlComercial / buildReportHtmlPadrao
   que agora usam formatDateBR para exibir dd/mm/yyyy
============================================================ */
router.get("/pdf", verifyToken, async (req: Request, res: Response) => {
  try {
    const { from, to } = parsePeriod(req.query);

    const where: any = {};
    if (req.query.clienteId) where.clienteId = String(req.query.clienteId);
    if (req.query.paymentMethod)
      where.paymentMethod = String(req.query.paymentMethod);

    if (from || to) {
      where.createdAt = {};
      if (from) where.createdAt.gte = from;
      if (to) where.createdAt.lte = to;
    }

    const sales = await prisma.sale.findMany({
      where,
      include: {
        user: true,
        cliente: true,
        items: { include: { product: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const rankingData = await prisma.saleItem.groupBy({
      by: ["productId"],
      where: { saleId: { in: sales.map((s) => s.id) } },
      _sum: { quantity: true, price: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 20,
    });

    const ranking = await Promise.all(
      rankingData.map(async (r) => {
        const product = await prisma.product.findUnique({
          where: { id: r.productId },
        });
        return {
          productName: product?.name ?? "Produto removido",
          quantity: r._sum.quantity ?? 0,
          revenue: r._sum.price ?? 0,
        };
      })
    );

    const totalVendido = sales.reduce((acc, s) => {
      if (["DINHEIRO", "PIX", "DEBITO", "CREDITO"].includes(s.paymentMethod))
        return acc + s.total;
      if (s.paymentMethod === "PAGAMENTO_PARCIAL")
        return acc + (s.partialAmount ?? 0);
      return acc;
    }, 0);

    const model = String(req.query.model || "padrao");

    const html =
      model === "3"
        ? buildReportHtmlComercial({
            period: {
              from: from ? new Date(from) : null,
              to: to ? new Date(to) : null,
            },
            sales,
            ranking,
            totalVendido,
            generatedAt: new Date(),
          })
        : buildReportHtmlPadrao({
            period: {
              from: from ? new Date(from) : null,
              to: to ? new Date(to) : null,
            },
            sales,
            ranking,
            totalVendido,
            generatedAt: new Date(),
          });

    const browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
    });

    await browser.close();

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="relatorio_${Date.now()}.pdf"`
    );

    return res.send(pdfBuffer);
  } catch (err) {
    console.error("ERRO /reports/pdf:", err);
    return res.status(500).json({ error: "Erro ao gerar PDF." });
  }
});

export default router;
