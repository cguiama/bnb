// src/pages/dashboard/Carrinho.tsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useVenda } from "../../context/VendaContext";
import { useCart } from "../../hooks/useCart";
import api from "../../services/api";

export default function Carrinho() {
  const navigate = useNavigate();
  const { clienteSelecionado } = useVenda();
  const { cart, total, loading, loadCart } = useCart();

  const [pendingChanges, setPendingChanges] = useState<
    Record<
      string,
      { tempQty: number; changed: boolean; wantingRemove: boolean }
    >
  >({});

  const applyChange = async (itemId: string) => {
    const itemState = pendingChanges[itemId];
    if (!itemState) return;

    const original = cart.items.find((i) => i.id === itemId);
    if (!original) return;

    // remoção
    if (itemState.wantingRemove) {
      await api.delete(`/cart/item/${itemId}`);
      await loadCart();

      setPendingChanges((prev) => {
        const n = { ...prev };
        delete n[itemId];
        return n;
      });

      return;
    }

    // alterar quantidade final
    const finalQty = itemState.tempQty;

    await api.put("/cart/item/update", {
      itemId,
      quantity: finalQty,
    });

    await loadCart();

    setPendingChanges((prev) => {
      const n = { ...prev };
      delete n[itemId];
      return n;
    });
  };

  const changeQty = (itemId: string, direction: "+" | "-") => {
    const cartItem = cart.items.find((i) => i.id === itemId);
    if (!cartItem) return;

    const current = pendingChanges[itemId]?.tempQty ?? cartItem.quantity;
    const next = direction === "+" ? current + 1 : Math.max(1, current - 1);

    setPendingChanges((prev) => ({
      ...prev,
      [itemId]: {
        tempQty: next,
        changed: next !== cartItem.quantity,
        wantingRemove: false,
      },
    }));
  };

  const askRemove = (itemId: string) => {
    setPendingChanges((prev) => ({
      ...prev,
      [itemId]: {
        tempQty: prev[itemId]?.tempQty ?? 1,
        changed: true,
        wantingRemove: true,
      },
    }));
  };

  const cancelChange = (itemId: string) => {
    setPendingChanges((prev) => {
      const n = { ...prev };
      delete n[itemId];
      return n;
    });
  };

  return (
    <div style={container}>
      <h1 style={title}>Carrinho 🧾</h1>

      <div style={clienteBox}>
        <span>👤 Cliente:</span>
        <strong style={clienteNome}>
          {clienteSelecionado ? clienteSelecionado.nome : "Nenhum selecionado"}
        </strong>
      </div>

      {loading ? (
        <p style={empty}>Carregando carrinho...</p>
      ) : cart.items.length === 0 ? (
        <p style={empty}>Nenhum produto no carrinho.</p>
      ) : (
        <div style={grid}>
          {[...cart.items]
            .sort((a, b) => {
              // Fallback para createdAt inexistente
              const createdA = (a as any).createdAt;
              const createdB = (b as any).createdAt;

              if (createdA && createdB) {
                return (
                  new Date(createdA).getTime() - new Date(createdB).getTime()
                );
              }

              // Ordenação estável por ID se createdAt não existir
              return a.id.localeCompare(b.id);
            })
            .map((p) => {
              const state = pendingChanges[p.id];
              const tempQty = state?.tempQty ?? p.quantity;

              const isRemoving = state?.wantingRemove;
              const hasChanges = state?.changed;

              return (
                <div key={p.id} style={card}>
                  <h3 style={productName}>{p.product.name}</h3>
                  <p style={price}>R$ {p.product.price.toFixed(2)}</p>

                  {!isRemoving ? (
                    <>
                      <div style={qtyBox}>
                        <button
                          style={qtyBtn}
                          onClick={() => changeQty(p.id, "-")}
                        >
                          −
                        </button>

                        <span style={qty}>{tempQty}</span>

                        <button
                          style={qtyBtn}
                          onClick={() => changeQty(p.id, "+")}
                        >
                          +
                        </button>
                      </div>

                      <button style={removeBtn} onClick={() => askRemove(p.id)}>
                        Remover
                      </button>
                    </>
                  ) : (
                    <p
                      style={{
                        color: "#ff7675",
                        fontWeight: "bold",
                        marginTop: 10,
                      }}
                    >
                      Confirmar remoção?
                    </p>
                  )}

                  {hasChanges && (
                    <div style={{ marginTop: 10 }}>
                      <button
                        style={confirmBtn}
                        onClick={() => applyChange(p.id)}
                      >
                        {isRemoving
                          ? "Confirmar Remoção"
                          : "Confirmar Alterações"}
                      </button>

                      <button
                        style={cancelBtn}
                        onClick={() => cancelChange(p.id)}
                      >
                        Cancelar
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      )}

      {cart.items.length > 0 && (
        <>
          <h2 style={totalBox}>Total: R$ {total.toFixed(2)}</h2>

          <button
            style={trocarClienteBtn}
            onClick={() => navigate("/dashboard/clientes")}
          >
            Trocar Cliente 👥
          </button>
        </>
      )}
    </div>
  );
}

/* ==== ESTILOS TIPADOS ==== */
const container: React.CSSProperties = {
  padding: "40px",
  minHeight: "100vh",
  background: "linear-gradient(135deg,#1e1e2f,#292945)",
  color: "#fff",
  fontFamily: "Arial, sans-serif",
};

const title: React.CSSProperties = {
  textAlign: "center",
  marginBottom: 25,
  fontSize: 26,
  color: "#00bcd4",
};

const clienteBox: React.CSSProperties = {
  background: "#2e2e42",
  padding: "15px",
  borderRadius: 12,
  marginBottom: 25,
  fontSize: 18,
  display: "flex",
  alignItems: "center",
  gap: 10,
};

const clienteNome: React.CSSProperties = {
  color: "#00e5ff",
  fontWeight: "bold",
};

const empty: React.CSSProperties = {
  textAlign: "center",
  marginTop: 30,
  color: "#bbb",
  fontSize: 18,
};

const grid: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
  gap: 20,
};

const card: React.CSSProperties = {
  background: "#2e2e42",
  borderRadius: 15,
  padding: 20,
  textAlign: "center",
  boxShadow: "0 4px 15px rgba(0,0,0,0.3)",
};

const productName: React.CSSProperties = {
  margin: 0,
  fontSize: 20,
  fontWeight: "bold",
};

const price: React.CSSProperties = {
  fontSize: 16,
  marginTop: 8,
  marginBottom: 12,
  fontWeight: "bold",
  color: "#00bcd4",
};

const qtyBox: React.CSSProperties = {
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  gap: 12,
  marginBottom: 12,
};

const qtyBtn: React.CSSProperties = {
  background: "#00bcd4",
  color: "#fff",
  border: "none",
  padding: "8px 14px",
  borderRadius: 8,
  cursor: "pointer",
  fontSize: 18,
  fontWeight: "bold",
};

const qty: React.CSSProperties = {
  fontSize: 20,
  fontWeight: "bold",
};

const removeBtn: React.CSSProperties = {
  background: "#d63031",
  color: "#fff",
  border: "none",
  padding: "10px",
  width: "100%",
  borderRadius: 8,
  cursor: "pointer",
  fontWeight: "bold",
  marginTop: 5,
};

const confirmBtn: React.CSSProperties = {
  background: "#2ecc71",
  padding: "10px",
  width: "100%",
  borderRadius: 8,
  border: "none",
  color: "#fff",
  cursor: "pointer",
  fontWeight: "bold",
  marginBottom: 6,
};

const cancelBtn: React.CSSProperties = {
  background: "#888",
  padding: "10px",
  width: "100%",
  borderRadius: 8,
  border: "none",
  color: "#fff",
  cursor: "pointer",
  fontWeight: "bold",
};

const totalBox: React.CSSProperties = {
  textAlign: "center",
  color: "#00bcd4",
  fontSize: 24,
  marginTop: 30,
  marginBottom: 10,
};

const trocarClienteBtn: React.CSSProperties = {
  width: "100%",
  padding: "14px",
  background: "#0288d1",
  border: "none",
  color: "#fff",
  borderRadius: 12,
  cursor: "pointer",
  fontSize: 20,
  fontWeight: "bold",
  marginTop: 10,
};
