// src/pages/dashboard/relatorios/Relatorios.tsx
import React, { useEffect, useState, useRef } from "react";
import api from "../../../services/api";
import { useVenda } from "../../../context/VendaContext";
import html2pdf from "html2pdf.js";

/* ============================
   Tipagens
============================ */
interface VendaResumo {
  id: string;
  total: number;
  createdAt: string;
  paymentMethod: string;
  user: { name: string };
  cliente?: { nome: string };
  itens: {
    produto: string;
    quantidade: number;
    valorUnitario: number;
    valorTotal: number;
  }[];
}

interface RankingItem {
  productId: string;
  productName: string;
  quantitySold: number;
  revenue: number;
}

interface UserSales {
  userId: string;
  userName: string;
  totalVendido: number;
  vendasCount: number;
}

interface Cliente {
  id: string;
  nome: string;
}

/* ============================
   Componente
============================ */
export default function Relatorios() {
  const { carregandoInicial } = useVenda();

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [clienteId, setClienteId] = useState("");

  const [paymentMethod, setPaymentMethod] = useState("");

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [loading, setLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  const [salesTotal, setSalesTotal] = useState(0);
  const [ticketMedio, setTicketMedio] = useState(0);
  const [salesCount, setSalesCount] = useState(0);
  const [vendas, setVendas] = useState<VendaResumo[]>([]);
  const [ranking, setRanking] = useState<RankingItem[]>([]);
  const [porUsuario, setPorUsuario] = useState<UserSales[]>([]);

  const pdfRef = useRef<HTMLDivElement>(null);

  /* ========================================================
   🔥 NOVO — EXCLUIR DADOS (SEM SENHA - MODO TESTE)
======================================================== */
  const excluirDados = async () => {
    const confirmacao = window.confirm(
      "⚠️ ATENÇÃO!\n\nIsso irá EXCLUIR TODAS as vendas, relatórios e históricos Selecionados.\n\nDeseja continuar?"
    );

    if (!confirmacao) return;

    try {
      setLoading(true);

      // 🔥 chamada direta, sem senha
      await api.delete("/reports/clear", {
        params: {
          clienteId: clienteId || undefined,
          paymentMethod: paymentMethod || undefined,
          from: from || undefined,
          to: to || undefined,
        },
      });

      alert("✅ Dados excluídos com sucesso.");

      // Recarrega relatórios vazios
      loadAllReports({});
    } catch (err: any) {
      console.error("Erro ao excluir dados:", err);

      const msg = err?.response?.data?.error || "Erro ao excluir dados.";

      alert(msg);
    }
  };

  /* ========================================================
     CARREGAR CLIENTES
  ======================================================== */
  useEffect(() => {
    api
      .get("/clientes")
      .then((res) => setClientes(res.data))
      .catch((err) => console.error("Erro ao carregar clientes:", err));
  }, []);

  /* ========================================================
     CARREGAR RELATÓRIOS
  ======================================================== */
  const loadAllReports = async (custom?: { from?: string; to?: string }) => {
    try {
      setLoading(true);

      const params: any = {};
      const f = custom?.from ?? from;
      const t = custom?.to ?? to;

      if (f) params.from = f;
      if (t) params.to = t;
      if (clienteId) params.clienteId = clienteId;
      if (paymentMethod) params.paymentMethod = paymentMethod;

      const salesRes = await api.get("/reports/sales", { params });

      const normalized = salesRes.data.sales.map((v: any) => ({
        id: v.id,
        total: Number(v.total),
        createdAt: v.createdAt,
        paymentMethod: v.paymentMethod,
        user: v.user ?? { name: "—" },
        cliente: v.cliente ?? null,
        itens: Array.isArray(v.itens) ? v.itens : [],
      }));

      setVendas(normalized);
      setSalesTotal(salesRes.data.totalVendido);
      setSalesCount(salesRes.data.count);

      const ticketRes = await api.get("/reports/ticket-average", { params });
      setTicketMedio(ticketRes.data.ticketMedio);

      const rankingRes = await api.get("/reports/product-ranking", {
        params: { ...params, limit: 10 },
      });
      setRanking(rankingRes.data.data);

      const userRes = await api.get("/reports/sales-by-user", { params });
      setPorUsuario(userRes.data.data);
    } catch (err) {
      console.error("❌ Erro ao carregar relatórios:", err);
      alert("Erro ao carregar relatórios.");
    } finally {
      setLoading(false);
    }
  };

  /* ========================================================
     PDF MODELO 3 — Agora com resumo estilizado!
  ======================================================== */
  const gerarPdfModelo3 = async () => {
    try {
      setPdfLoading(true);

      const tempDiv = document.createElement("div");
      tempDiv.style.padding = "20px";
      tempDiv.style.fontFamily = "Arial, sans-serif";
      tempDiv.style.background = "#fff";
      tempDiv.style.color = "#000";
      tempDiv.style.width = "760px";

      const globalCss = `
      <style>
        .venda-card {
          border: 1px solid #ddd;
          padding: 14px;
          border-radius: 8px;
          margin-bottom: 20px;
          background: #fff;
          page-break-inside: avoid;
        }
        table { width: 100%; border-collapse: collapse; margin-top: 8px; }
        th { background:#e8f4ff; padding:6px; border-bottom:1px solid #ccc; text-align:left; }
        td { padding:6px; border-bottom:1px solid #eee; }

        /* 🔥 RESUMO PDF */
        .resumo-vendas {
          margin: 10px 0 20px 0;
          padding: 12px;
          background: #e8f4ff;
          border: 1px solid #ccc;
          border-radius: 6px;
          font-size: 14px;
        }
        .resumo-vendas b { color: #0b74b8; }
      </style>
    `;

      const resumoHtml = `
        <div class="resumo-vendas">
          <div><b>Total Vendido:</b> R$ ${salesTotal.toFixed(2)}</div>
          <div><b>Total de Vendas:</b> ${salesCount}</div>
          <div><b>Ticket Médio:</b> R$ ${ticketMedio.toFixed(2)}</div>
        </div>
      `;

      tempDiv.innerHTML = `
      ${globalCss}

      <h1 style="color:#0b74b8;">Relatório Comercial (Bardos & Bruxas)</h1>

      <p><b>Período:</b> ${
        from ? new Date(from).toLocaleDateString("pt-BR") : "—"
      } até ${to ? new Date(to).toLocaleDateString("pt-BR") : "—"}</p>

      <p><b>Cliente:</b> ${
        clienteId ? clientes.find((c) => c.id === clienteId)?.nome : "Todos"
      }</p>

      <hr style="margin:20px 0; border:none; border-top:1px solid #bbb;" />

      <h2>Vendas</h2>

        ${resumoHtml}   <!-- 🔥 RESUMO ADICIONADO -->

        ${vendas
          .map(
            (v) => `
          <div class="venda-card">
            <div><b>Data:</b> ${new Date(v.createdAt).toLocaleString(
              "pt-BR"
            )}</div>
            <div><b>Valor:</b> R$ ${v.total.toFixed(2)}</div>
            <div><b>Pagamento:</b> ${v.paymentMethod}</div>
            <div><b>Operador:</b> ${v.user?.name}</div>
            <div><b>Cliente:</b> ${v.cliente?.nome || "—"}</div>

            <table>
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Qtd</th>
                  <th>Unit</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                ${v.itens
                  .map(
                    (i) => `
                  <tr>
                    <td>${i.produto}</td>
                    <td>${i.quantidade}</td>
                    <td>R$ ${i.valorUnitario.toFixed(2)}</td>
                    <td>R$ ${i.valorTotal.toFixed(2)}</td>
                  </tr>
                `
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        `
          )
          .join("")}
      `;

      document.body.appendChild(tempDiv);

      const opt: any = {
        margin: 5,
        filename: `relatorio_modelo3_${Date.now()}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      };

      const worker = html2pdf().from(tempDiv).set(opt);
      const pdfBlob = await worker.outputPdf("blob");

      worker.save();

      const url = URL.createObjectURL(pdfBlob);
      window.open(url, "_blank");

      document.body.removeChild(tempDiv);
    } catch (err) {
      console.error("Erro PDF:", err);
    } finally {
      setPdfLoading(false);
    }
  };

  /* ========================================================
     FILTROS RÁPIDOS
  ======================================================== */
  const dataLocal = (dias = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + dias);
    return d.toISOString().split("T")[0];
  };

  const filtrosRapidos = {
    hoje: () => {
      const d = dataLocal(0);
      setFrom(d);
      setTo(d);
      loadAllReports({ from: d, to: d });
    },
    ontem: () => {
      const d = dataLocal(-1);
      setFrom(d);
      setTo(d);
      loadAllReports({ from: d, to: d });
    },
    semana: () => {
      const hoje = new Date();
      const inicio = new Date(
        hoje.getFullYear(),
        hoje.getMonth(),
        hoje.getDate() - hoje.getDay()
      );
      const f = inicio.toISOString().split("T")[0];
      const t = hoje.toISOString().split("T")[0];
      setFrom(f);
      setTo(t);
      loadAllReports({ from: f, to: t });
    },
    mes: () => {
      const hoje = new Date();
      const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
      const f = inicio.toISOString().split("T")[0];
      const t = hoje.toISOString().split("T")[0];
      setFrom(f);
      setTo(t);
      loadAllReports({ from: f, to: t });
    },
    limpar: () => {
      setFrom("");
      setTo("");
      setClienteId("");
      setPaymentMethod("");
      loadAllReports({});
    },
  };

  /* ============================
     CARREGAMENTO INICIAL
============================ */
  useEffect(() => {
    if (!carregandoInicial) loadAllReports();
  }, [carregandoInicial]);

  /* ============================
       UI
============================ */
  return (
    <div style={container}>
      <div ref={pdfRef}>
        <h1 style={titulo}>📊 Relatórios</h1>

        {/* FILTROS RÁPIDOS */}
        <div style={filtrosRapidosBox}>
          <button style={btnFast} onClick={filtrosRapidos.hoje}>
            Hoje
          </button>
          <button style={btnFast} onClick={filtrosRapidos.ontem}>
            Ontem
          </button>
          <button style={btnFast} onClick={filtrosRapidos.semana}>
            Semana
          </button>
          <button style={btnFast} onClick={filtrosRapidos.mes}>
            Mês
          </button>
          <button style={btnFastClear} onClick={filtrosRapidos.limpar}>
            Limpar
          </button>
        </div>

        {/* FILTROS MANUAIS */}
        <div style={filtros}>
          <div style={filtroItem}>
            <label>Cliente:</label>
            <select
              value={clienteId}
              onChange={(e) => setClienteId(e.target.value)}
              style={input}
            >
              <option value="">Todos</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
          </div>

          <div style={filtroItem}>
            <label>Pagamento:</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              style={input}
            >
              <option value="">Todos</option>
              <option value="DINHEIRO">Dinheiro</option>
              <option value="PIX">PIX</option>
              <option value="DEBITO">Débito</option>
              <option value="CREDITO">Crédito</option>
            </select>
          </div>

          <div style={filtroItem}>
            <label>De:</label>
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              style={input}
            />
          </div>

          <div style={filtroItem}>
            <label>Até:</label>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              style={input}
            />
          </div>

          <button style={btnAplicar} onClick={() => loadAllReports()}>
            {loading ? "Carregando..." : "Aplicar"}
          </button>

          <button
            style={{ ...btnAplicar, background: "#4caf50", marginLeft: 8 }}
            onClick={gerarPdfModelo3}
            disabled={pdfLoading}
          >
            {pdfLoading ? "Gerando..." : "Gerar PDF (FINANCEIRO)"}
          </button>

          <button
            style={{ ...btnAplicar, background: "#d62828", marginLeft: 8 }}
            onClick={excluirDados}
          >
            Excluir Dados
          </button>
        </div>

        {/* CARDS */}
        <div style={cardsWrapper}>
          <div style={card}>
            <span style={cardLabel}>Total Vendido</span>
            <strong style={cardValor}>R$ {salesTotal.toFixed(2)}</strong>
          </div>

          <div style={card}>
            <span style={cardLabel}>Total de Vendas</span>
            <strong style={cardValor}>{salesCount}</strong>
          </div>

          <div style={card}>
            <span style={cardLabel}>Ticket Médio</span>
            <strong style={cardValor}>R$ {ticketMedio.toFixed(2)}</strong>
          </div>
        </div>

        {/* RANKING */}
        <h2 style={subtitulo}>🏆 Produtos Mais Vendidos</h2>
        <div style={tableWrapper}>
          <table style={table}>
            <thead>
              <tr>
                <th style={th}>Produto</th>
                <th style={th}>Qtd</th>
                <th style={th}>Faturamento</th>
              </tr>
            </thead>
            <tbody>
              {ranking.map((p) => (
                <tr key={p.productId} style={tr}>
                  <td style={td}>{p.productName}</td>
                  <td style={td}>{p.quantitySold}</td>
                  <td style={td}>R$ {p.revenue.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* LISTA DE VENDAS */}
        <h2 style={subtitulo}>🧾 Vendas do Período</h2>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {vendas.length === 0 && (
            <div
              style={{
                background: "#2e2e42",
                padding: "20px",
                borderRadius: "12px",
                border: "1px solid #3a3a50",
                color: "#fff",
              }}
            >
              Nenhuma venda encontrada.
            </div>
          )}

          {vendas.map((v) => (
            <div
              key={v.id}
              style={{
                background: "#2e2e42",
                borderRadius: "12px",
                border: "1px solid #3a3a50",
                padding: "20px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  borderBottom: "1px solid #3a3a50",
                  paddingBottom: "10px",
                  marginBottom: "15px",
                }}
              >
                <div>
                  <strong style={{ fontSize: "20px", color: "#00e5ff" }}>
                    R$ {v.total.toFixed(2)}
                  </strong>
                  <div style={{ marginTop: "4px", color: "#ccc" }}>
                    {new Date(v.createdAt).toLocaleDateString("pt-BR")}
                  </div>
                </div>

                <div
                  style={{
                    textAlign: "right",
                    color: "#ccc",
                    fontSize: "14px",
                  }}
                >
                  <div>
                    <strong style={{ color: "#00bcd4" }}>Operador:</strong>{" "}
                    {v.user?.name}
                  </div>
                  <div>
                    <strong style={{ color: "#00bcd4" }}>Pagamento:</strong>{" "}
                    {v.paymentMethod}
                  </div>
                  <div>
                    <strong style={{ color: "#00bcd4" }}>Cliente:</strong>{" "}
                    {v.cliente?.nome || "---"}
                  </div>
                </div>
              </div>

              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th style={{ ...th, background: "#232333" }}>Produto</th>
                    <th style={{ ...th, background: "#232333" }}>Qtd</th>
                    <th style={{ ...th, background: "#232333" }}>Unit</th>
                    <th style={{ ...th, background: "#232333" }}>Total</th>
                  </tr>
                </thead>

                <tbody>
                  {v.itens.length === 0 ? (
                    <tr>
                      <td style={td} colSpan={4}>
                        Esta venda não possui itens.
                      </td>
                    </tr>
                  ) : (
                    v.itens.map((item, i) => (
                      <tr key={i} style={tr}>
                        <td style={td}>{item.produto}</td>
                        <td style={td}>{item.quantidade}</td>
                        <td style={td}>R$ {item.valorUnitario.toFixed(2)}</td>
                        <td style={td}>R$ {item.valorTotal.toFixed(2)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =============================
   ESTILOS
============================= */
const container: React.CSSProperties = {
  padding: "20px",
  color: "#fff",
  fontFamily: "Arial, sans-serif",
};

const titulo: React.CSSProperties = {
  fontSize: 30,
  fontWeight: "bold",
  marginBottom: 20,
  color: "#00bcd4",
};

const filtrosRapidosBox: React.CSSProperties = {
  display: "flex",
  gap: 10,
  marginBottom: 15,
  flexWrap: "wrap",
};

const btnFast: React.CSSProperties = {
  background: "#0288d1",
  padding: "8px 14px",
  border: "none",
  borderRadius: 8,
  color: "#fff",
  cursor: "pointer",
  fontWeight: "bold",
};

const btnFastClear: React.CSSProperties = {
  background: "#d62828",
  padding: "8px 14px",
  border: "none",
  borderRadius: 8,
  color: "#fff",
  cursor: "pointer",
  fontWeight: "bold",
};

const filtros: React.CSSProperties = {
  display: "flex",
  gap: 15,
  marginBottom: 25,
  flexWrap: "wrap",
};

const filtroItem: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
};

const input: React.CSSProperties = {
  padding: "8px",
  background: "#1f1f2f",
  border: "1px solid #333",
  borderRadius: 8,
  color: "#fff",
  width: 160,
};

const btnAplicar: React.CSSProperties = {
  background: "#00bcd4",
  border: "none",
  padding: "10px 16px",
  borderRadius: 8,
  cursor: "pointer",
  color: "#fff",
  fontWeight: "bold",
  height: 40,
  alignSelf: "end",
};

const cardsWrapper: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: 20,
  marginBottom: 30,
};

const card: React.CSSProperties = {
  background: "#2e2e42",
  padding: 20,
  borderRadius: 12,
  boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
};

const cardLabel: React.CSSProperties = {
  color: "#ccc",
};

const cardValor: React.CSSProperties = {
  fontSize: 26,
  fontWeight: "bold",
  marginTop: 8,
  color: "#00e5ff",
};

const subtitulo: React.CSSProperties = {
  marginTop: 30,
  marginBottom: 10,
  fontSize: 24,
  color: "#00e5ff",
};

const tableWrapper: React.CSSProperties = {
  overflowX: "auto",
  marginBottom: 35,
};

const table: React.CSSProperties = {
  width: "100%",
  borderCollapse: "collapse",
  background: "#2e2e42",
  borderRadius: 10,
};

const th: React.CSSProperties = {
  padding: "10px 14px",
  background: "#232333",
  color: "#00bcd4",
  textAlign: "left",
  fontWeight: "bold",
};

const tr: React.CSSProperties = {
  borderBottom: "1px solid #3a3a50",
};

const td: React.CSSProperties = {
  padding: "10px 14px",
  color: "#fff",
};
