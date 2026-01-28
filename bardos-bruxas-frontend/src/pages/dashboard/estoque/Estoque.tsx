// src/pages/dashboard/estoque/Estoque.tsx
import React, { useEffect, useState } from "react";
import api from "../../../services/api";

/* ===============================
   TIPAGENS
================================ */
interface Produto {
  id: string;
  name: string;
  price: number;
  stock: number | null;
  category?: string;
  sku?: string;
  barcode?: string;
  createdAt: string;
}

/* ===============================
   COMPONENTE ESTOQUE
================================ */
export default function Estoque() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [busca, setBusca] = useState("");
  const [lowStock, setLowStock] = useState(false);

  const [loading, setLoading] = useState(false);

  // modal ajuste
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Produto | null>(null);
  const [newStock, setNewStock] = useState("");

  /* ===============================
     CARREGAR PRODUTOS
  ================================= */
  const loadProdutos = async () => {
    try {
      setLoading(true);

      const params: any = {};
      if (busca.trim() !== "") params.search = busca;
      if (lowStock) params.low = "true";

      // ✔ ROTA CORRETA DO BACKEND
      const res = await api.get("/stock/products", { params });

      setProdutos(res.data.data ?? []);
    } catch (err) {
      console.error("Erro ao carregar produtos:", err);
      alert("Erro ao carregar estoque.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProdutos();
  }, []);

  /* ===============================
     ABRIR MODAL DE AJUSTE
  ================================= */
  const abrirAjuste = (p: Produto) => {
    setSelectedProduct(p);
    setNewStock(String(p.stock ?? 0));
    setModalOpen(true);
  };

  /* ===============================
     SALVAR AJUSTE
  ================================= */
  const salvarAjuste = async () => {
    try {
      if (!selectedProduct) return;
      const valor = Number(newStock);

      if (!Number.isFinite(valor)) {
        alert("Valor inválido.");
        return;
      }

      await api.post("/stock/adjust", {
        productId: selectedProduct.id,
        newStock: valor,
      });

      alert("Estoque atualizado com sucesso!");

      setModalOpen(false);
      setSelectedProduct(null);
      loadProdutos();
    } catch (err) {
      console.error("Erro ao ajustar estoque:", err);
      alert("Erro ao ajustar estoque.");
    }
  };

  /* ===============================
     UI
  ================================= */
  return (
    <div style={container}>
      <h1 style={titulo}>📦 Estoque</h1>

      {/* FILTROS */}
      <div style={filtros}>
        <input
          type="text"
          placeholder="Buscar produto..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          style={input}
        />

        <label style={labelCheck}>
          <input
            type="checkbox"
            checked={lowStock}
            onChange={(e) => setLowStock(e.target.checked)}
          />
          Somente baixo estoque
        </label>

        <button style={btn} onClick={loadProdutos}>
          {loading ? "Carregando..." : "Aplicar"}
        </button>
      </div>

      {/* LISTA DE PRODUTOS */}
      <div style={tableWrapper}>
        <table style={table}>
          <thead>
            <tr>
              <th style={th}>Produto</th>
              <th style={th}>SKU</th>
              <th style={th}>Estoque</th>
              <th style={th}>Preço</th>
              <th style={th}>Ações</th>
            </tr>
          </thead>

          <tbody>
            {produtos.length === 0 && (
              <tr>
                <td style={td} colSpan={5}>
                  Nenhum produto encontrado.
                </td>
              </tr>
            )}

            {produtos.map((p) => (
              <tr key={p.id}>
                <td style={td}>{p.name}</td>
                <td style={td}>{p.sku ?? "—"}</td>
                <td style={td}>
                  {p.stock ?? 0}
                  {p.stock !== null && p.stock <= 5 && (
                    <span style={{ color: "red", marginLeft: 6 }}>⚠ Baixo</span>
                  )}
                </td>
                <td style={td}>R$ {p.price.toFixed(2)}</td>
                <td style={td}>
                  <button style={btnSmall} onClick={() => abrirAjuste(p)}>
                    Ajustar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      {modalOpen && selectedProduct && (
        <div style={modalOverlay}>
          <div style={modalBox}>
            <h3>Ajustar estoque</h3>

            <p>
              Produto: <b>{selectedProduct.name}</b>
            </p>

            <input
              type="number"
              style={input}
              value={newStock}
              onChange={(e) => setNewStock(e.target.value)}
            />

            <div style={modalButtons}>
              <button style={btn} onClick={salvarAjuste}>
                Salvar
              </button>
              <button
                style={{ ...btn, background: "#888" }}
                onClick={() => setModalOpen(false)}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ===============================
   ESTILOS
================================ */

const container: React.CSSProperties = {
  padding: "20px",
  color: "#fff",
  fontFamily: "Arial",
};

const titulo: React.CSSProperties = {
  fontSize: 28,
  fontWeight: "bold",
  marginBottom: 20,
};

const filtros: React.CSSProperties = {
  display: "flex",
  gap: 10,
  marginBottom: 20,
  flexWrap: "wrap",
};

const input: React.CSSProperties = {
  padding: "8px",
  borderRadius: 6,
  border: "1px solid #444",
  background: "#1f1f2f",
  color: "#fff",
};

const labelCheck: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 6,
};

const btn: React.CSSProperties = {
  padding: "8px 14px",
  background: "#00bcd4",
  color: "#fff",
  border: "none",
  borderRadius: 6,
  cursor: "pointer",
  fontWeight: "bold",
};

const tableWrapper: React.CSSProperties = {
  overflowX: "auto",
};

const table: React.CSSProperties = {
  width: "100%",
  borderCollapse: "collapse",
};

const th: React.CSSProperties = {
  padding: "10px 14px",
  background: "#232333",
  color: "#00bcd4",
  textAlign: "left",
};

const td: React.CSSProperties = {
  padding: "10px 14px",
  borderBottom: "1px solid #3a3a50",
};

const btnSmall: React.CSSProperties = {
  padding: "6px 10px",
  background: "#4caf50",
  color: "#fff",
  border: "none",
  borderRadius: 6,
  cursor: "pointer",
};

/* MODAL */
const modalOverlay: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100vw",
  height: "100vh",
  background: "rgba(0,0,0,0.6)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 999,
};

const modalBox: React.CSSProperties = {
  background: "#2e2e42",
  padding: 20,
  borderRadius: 10,
  minWidth: 300,
};

const modalButtons: React.CSSProperties = {
  marginTop: 20,
  display: "flex",
  justifyContent: "space-between",
};
