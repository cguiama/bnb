// src/pages/dashboard/Checkout.tsx
import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useVenda } from "../../context/VendaContext";
import { useCart } from "../../hooks/useCart";
import api from "../../services/api";

/* 🔥 Helper de data */
function formatDateTimeBR(date?: string) {
  if (!date) return "—";
  return new Date(date).toLocaleString("pt-BR");
}

export default function Checkout() {
  const { clienteSelecionado } = useVenda();
  const { cart, loading, clear, loadCart } = useCart();
  const navigate = useNavigate();

  const [processing, setProcessing] = useState(false);
  const [showPagamento, setShowPagamento] = useState(false);
  const [vendaFinalizada, setVendaFinalizada] = useState(false);
  const [formaPagamento, setFormaPagamento] = useState<string>("");

  const cupomRef = useRef<HTMLDivElement>(null);

  /* ============================================================
       IMPRIMIR CUPOM TÉRMICO 80MM
  ============================================================ */
  const imprimirCupom = () => {
    if (!cupomRef.current) return;

    const clienteHTML = `
      Nome: ${clienteSelecionado?.nome ?? "—"}<br/>
      CPF: ${clienteSelecionado?.cpf ?? "Não informado"}<br/>
      Pagamento: ${formaPagamento}
    `;

    const itensHTML = cart.items
      .map(
        (i) => `
        <div class="item">
          <div>
            <div>${i.product.name} x${i.quantity}</div>
            <small>Adicionado em: ${formatDateTimeBR(i.addedAt)}</small>
          </div>
          <span>R$ ${(i.product.price * i.quantity).toFixed(2)}</span>
        </div>`
      )
      .join("");

    const totalHTML = `TOTAL: R$ ${cart.total.toFixed(2)}`;

    const thermalHTML = `
      <html>
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <style>
            body {
              font-family: monospace;
              font-size: 14px;
              width: 280px;
              margin: 0 auto;
              padding: 10px;
            }
            .center { text-align: center; }
            .divider {
              border-bottom: 1px dashed #000;
              margin: 8px 0;
            }
            .item {
              display: flex;
              justify-content: space-between;
              margin: 6px 0;
            }
            .item small {
              font-size: 11px;
            }
            .titulo { font-weight: bold; margin-bottom: 4px; }
            .totais {
              font-size: 16px;
              font-weight: bold;
              margin-top: 10px;
              text-align: right;
            }
          </style>
        </head>
        <body>
          <div class="center"><strong>🧾 CUPOM NÃO FISCAL</strong></div>
          <div class="divider"></div>

          <div>
            <div class="titulo">Cliente:</div>
            ${clienteHTML}
          </div>

          <div class="divider"></div>

          <div>
            <div class="titulo">Produtos:</div>
            ${itensHTML}
          </div>

          <div class="divider"></div>
          <div class="totais">${totalHTML}</div>

          <div class="divider"></div>

          <div class="center">
            Bardos & Bruxas MC agradece!<br/>
            <small>${new Date().toLocaleString("pt-BR")}</small>
          </div>
        </body>
      </html>
    `;

    const win = window.open("", "_blank");
    if (!win) {
      alert("Erro ao abrir janela de impressão.");
      return;
    }

    win.document.write(thermalHTML);
    win.document.close();

    win.onload = () => {
      setTimeout(() => {
        win.print();
      }, 300);
    };
  };

  /* ============================================================
       FINALIZAR VENDA
  ============================================================ */
  const finalizar = async (paymentMethod: string) => {
    if (!clienteSelecionado) {
      alert("Selecione um cliente.");
      return;
    }
    if (cart.items.length === 0) {
      alert("Carrinho vazio.");
      return;
    }

    try {
      setProcessing(true);

      await api.post("/sales", {
        clienteId: clienteSelecionado.id,
        paymentMethod,
      });

      setFormaPagamento(paymentMethod);
      setVendaFinalizada(true);

      alert("Venda finalizada com sucesso!");
    } catch (err) {
      console.error("Erro finalizar venda:", err);
      alert("Erro ao finalizar venda.");
    } finally {
      setProcessing(false);
      setShowPagamento(false);
    }
  };

  /* ============================================================
       LIMPAR CARRINHO
  ============================================================ */
  const finalizarImpressao = async () => {
    await clear();
    await loadCart();
    navigate("/dashboard");
  };

  /* ============================================================
       UI
  ============================================================ */
  return (
    <div style={container}>
      <h1 style={title}>Fechamento da Venda 💰</h1>

      {loading ? (
        <p>Carregando...</p>
      ) : (
        <div style={cupom} ref={cupomRef}>
          <h2 style={cupomTitulo}>🧾 CUPOM FISCAL</h2>

          <div style={sessao}>
            <h3 style={subtitulo}>Cliente</h3>
            {clienteSelecionado ? (
              <>
                <p style={linhaCupom}>Nome: {clienteSelecionado.nome}</p>
                <p style={linhaCupom}>
                  CPF: {clienteSelecionado.cpf || "Não informado"}
                </p>
                {formaPagamento && (
                  <p style={linhaCupom}>Pagamento: {formaPagamento}</p>
                )}
              </>
            ) : (
              <p style={linhaCupom}>Nenhum cliente selecionado</p>
            )}
          </div>

          <hr style={divisor} />

          <div style={sessao}>
            <h3 style={subtitulo}>Produtos</h3>

            {cart.items.length === 0 ? (
              <p style={linhaCupom}>Nenhum produto adicionado</p>
            ) : (
              cart.items.map((i) => (
                <div key={i.id} style={produtoItem}>
                  <div style={colEsq}>
                    <span style={produtoNome}>{i.product.name}</span>
                    <span style={produtoQtd}>Qtd: {i.quantity}</span>
                    <span style={{ fontSize: 11, color: "#666" }}>
                    {formatDateTimeBR(i.addedAt)}
                    </span>
                  </div>

                  <div style={colDir}>
                    <span>R$ {i.product.price.toFixed(2)}</span>
                    <strong>
                      R$ {(i.product.price * i.quantity).toFixed(2)}
                    </strong>
                  </div>
                </div>
              ))
            )}
          </div>

          <hr style={divisor} />

          <div style={sessao}>
            <h3 style={totalTitulo}>TOTAL</h3>
            <p style={totalValor}>R$ {cart.total.toFixed(2)}</p>
          </div>
        </div>
      )}

      {/* BOTÕES */}
      {!vendaFinalizada && (
        <div style={botoes}>
          <button
            style={voltarBtn}
            onClick={() => navigate("/dashboard/produtos")}
          >
            ⬅ Voltar
          </button>

          <button
            style={finalizarBtn}
            onClick={() => setShowPagamento(true)}
            disabled={processing}
          >
            {processing ? "Processando..." : "💳 Finalizar Venda"}
          </button>
        </div>
      )}

      {vendaFinalizada && (
        <div style={{ textAlign: "center", marginTop: 20 }}>
          <button style={finalizarBtn} onClick={imprimirCupom}>
            🖨️ Imprimir Cupom
          </button>

          <button
            style={{ ...finalizarBtn, background: "#444", marginLeft: 10 }}
            onClick={finalizarImpressao}
          >
            ✔ Concluir
          </button>
        </div>
      )}

      {showPagamento && (
        <div style={modalOverlay}>
          <div style={modalBox}>
            <h2 style={{ marginBottom: 15 }}>
              Selecione a forma de pagamento
            </h2>

            <button style={payBtn} onClick={() => finalizar("DINHEIRO")}>
              💵 Dinheiro
            </button>
            <button style={payBtn} onClick={() => finalizar("PIX")}>
              ⚡ PIX
            </button>
            <button style={payBtn} onClick={() => finalizar("DEBITO")}>
              💳 Débito
            </button>
            <button style={payBtn} onClick={() => finalizar("CREDITO")}>
              🧾 Crédito
            </button>

            <button style={cancelBtn} onClick={() => setShowPagamento(false)}>
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================
    ESTILOS — intactos
============================================================ */
// (estilos iguais aos seus — mantidos)



/* ============================================================
    ESTILOS (originais — intactos)
============================================================ */
const container: React.CSSProperties = {
  padding: "20px",
  minHeight: "100vh",
  background: "linear-gradient(135deg,#1e1e2f,#292945)",
  color: "#fff",
};

const title: React.CSSProperties = {
  textAlign: "center",
  marginBottom: "20px",
  color: "#00bcd4",
};

const cupom: React.CSSProperties = {
  maxWidth: "420px",
  margin: "0 auto",
  background: "#fff",
  color: "#000",
  padding: "20px",
  borderRadius: 12,
  boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
  fontFamily: "monospace",
};

const cupomTitulo: React.CSSProperties = {
  textAlign: "center",
  marginBottom: 10,
  fontWeight: "bold",
};

const sessao: React.CSSProperties = { marginBottom: 15 };

const subtitulo: React.CSSProperties = {
  marginBottom: 5,
  fontSize: 16,
  fontWeight: "bold",
};

const linhaCupom: React.CSSProperties = { fontSize: 14, marginBottom: 4 };

const produtoItem: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  padding: "10px 0",
  borderBottom: "1px dashed #ccc",
};

const colEsq: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
};

const colDir: React.CSSProperties = {
  textAlign: "right",
  display: "flex",
  flexDirection: "column",
  gap: "3px",
};

const produtoNome: React.CSSProperties = { fontWeight: "bold" };
const produtoQtd: React.CSSProperties = { fontSize: 12, color: "#444" };

const divisor: React.CSSProperties = {
  margin: "15px 0",
  border: "none",
  borderTop: "1px solid #ccc",
};

const totalTitulo: React.CSSProperties = { fontSize: 18, marginBottom: 5 };

const totalValor: React.CSSProperties = {
  fontSize: 22,
  fontWeight: "bold",
  textAlign: "right",
};

const botoes: React.CSSProperties = {
  display: "flex",
  justifyContent: "center",
  gap: "20px",
  marginTop: "25px",
};

const voltarBtn: React.CSSProperties = {
  padding: "12px 20px",
  borderRadius: 8,
  background: "#555",
  color: "#fff",
  border: "none",
  cursor: "pointer",
  fontWeight: "bold",
};

const finalizarBtn: React.CSSProperties = {
  padding: "12px 25px",
  borderRadius: 8,
  background: "#00b894",
  color: "#fff",
  border: "none",
  cursor: "pointer",
  fontWeight: "bold",
};

const modalOverlay: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.6)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 999,
};

const modalBox: React.CSSProperties = {
  background: "#2e2e42",
  padding: "25px",
  borderRadius: 12,
  width: "90%",
  maxWidth: "350px",
  textAlign: "center",
  color: "#fff",
  boxShadow: "0 4px 15px rgba(0,0,0,0.4)",
};

const payBtn: React.CSSProperties = {
  width: "100%",
  padding: "12px",
  marginBottom: "10px",
  borderRadius: 8,
  border: "none",
  cursor: "pointer",
  background: "#00bcd4",
  color: "#fff",
  fontWeight: "bold",
};

const cancelBtn: React.CSSProperties = {
  width: "100%",
  padding: "12px",
  borderRadius: 8,
  border: "none",
  cursor: "pointer",
  background: "#d63031",
  color: "#fff",
  fontWeight: "bold",
};
