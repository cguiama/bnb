// src/pages/dashboard/Products.tsx
import React, { useEffect, useState, useMemo } from "react";
import api from "../../services/api";
import { useVenda } from "../../context/VendaContext";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../hooks/useCart";

interface Product {
  id: string;
  name: string;
  price: number;
  stock?: number | null;
  image?: string | null;
  description?: string | null;
  category?: string | null;
}

export default function Products() {
  const { clienteSelecionado } = useVenda();
  const { cart, addToCart } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // 📌 Carregar produtos
  useEffect(() => {
    setLoading(true);
    api
      .get("/produtos")
      .then((res) => {
        const adaptados = (res.data || []).map((p: any) => ({
          id: p.id,
          name: p.name ?? p.nome ?? "",
          price: typeof p.price === "number" ? p.price : Number(p.price) || 0,
          stock: p.stock ?? p.estoque ?? null,
          image: p.image ?? p.imagem ?? null,
          description: p.description ?? p.descricao ?? "",
          category: p.category ?? p.categoria ?? "",
        }));
        setProducts(adaptados);
      })
      .catch((err) => {
        console.error(err);
        setError("Erro ao carregar produtos.");
      })
      .finally(() => setLoading(false));
  }, []);

  // 📌 Filtro
  const filtered = useMemo(() => {
    const termo = search.toLowerCase().trim();
    if (!termo) return products;
    return products.filter((p) => {
      const nome = p.name?.toLowerCase() ?? "";
      const desc = p.description?.toLowerCase() ?? "";
      const categoria = p.category?.toLowerCase() ?? "";
      return (
        nome.includes(termo) ||
        desc.includes(termo) ||
        categoria.includes(termo)
      );
    });
  }, [products, search]);

  return (
    <div style={container}>
      {/* 🔥 BOTÃO FIXO SUPERIOR → IR PARA CARRINHO */}
      {clienteSelecionado && (
        <button
          style={cartButton}
          onClick={() => navigate("/dashboard/carrinho")}
        >
          🛒 Carrinho ({cart.items.length})
        </button>
      )}

      <h1 style={title}>Produtos 🛍️</h1>

      <div style={topBar}>
        <input
          type="text"
          placeholder="Buscar produto..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={searchInput}
        />
      </div>

      {clienteSelecionado && (
        <div style={clienteBox}>
          <span>
            👤 Cliente: <strong>{clienteSelecionado.nome}</strong>
          </span>
          <button
            onClick={() => navigate("/dashboard/clientes")}
            style={trocarButton}
          >
            Trocar
          </button>
        </div>
      )}

      {loading && <p style={message}>Carregando...</p>}
      {error && <p style={{ ...message, color: "#ff7675" }}>{error}</p>}

      <div style={list}>
        {filtered.map((produto) => {
          const estaNoCarrinho = cart?.items?.some(
            (i) => i.productId === produto.id
          );
          return (
            <div key={produto.id} style={card}>
              <h3>{produto.name}</h3>
              <p style={price}>R$ {(produto.price ?? 0).toFixed(2)}</p>

              <button
                style={{
                  ...addButton,
                  background: estaNoCarrinho ? "#2ecc71" : "#00bcd4",
                  cursor: estaNoCarrinho ? "default" : "pointer",
                  opacity: estaNoCarrinho ? 0.9 : 1,
                }}
                disabled={estaNoCarrinho}
                onClick={() => addToCart(produto.id)}
              >
                {estaNoCarrinho ? "✔ Adicionado" : "➕ Adicionar"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* =========================
      ESTILOS
========================= */

const cartButton: React.CSSProperties = {
  position: "fixed",
  top: 65,
  right: 20,
  zIndex: 9999,
  background: "#0288d1",
  color: "#fff",
  padding: "14px 18px",
  borderRadius: "50px",
  border: "none",
  cursor: "pointer",
  fontSize: "12px",
  fontWeight: "bold",
  boxShadow: "0 4px 12px rgba(0,0,0,0.25)",
};

const container: React.CSSProperties = {
  padding: "40px",
  background: "linear-gradient(135deg,#1e1e2f,#292945)",
  minHeight: "100vh",
  color: "#fff",
  fontFamily: "Arial, sans-serif",
  paddingTop: "70px", // espaço para o botão fixo
};

const title: React.CSSProperties = {
  textAlign: "center",
  marginBottom: "20px",
  color: "#00bcd4",
};

const topBar: React.CSSProperties = {
  display: "flex",
  justifyContent: "center",
  marginBottom: "20px",
};

const searchInput: React.CSSProperties = {
  padding: "10px",
  width: "300px",
  borderRadius: "8px",
  border: "none",
  outline: "none",
  fontSize: "16px",
};

const clienteBox: React.CSSProperties = {
  background: "#2e2e42",
  padding: "15px",
  borderRadius: "12px",
  marginBottom: "20px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const trocarButton: React.CSSProperties = {
  background: "#d63031",
  padding: "8px 12px",
  border: "none",
  borderRadius: "8px",
  color: "#fff",
  cursor: "pointer",
  fontWeight: "bold",
};

const list: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
  gap: "20px",
};

const card: React.CSSProperties = {
  background: "#2e2e42",
  borderRadius: "15px",
  padding: "20px",
  textAlign: "center",
  boxShadow: "0 4px 15px rgba(0,0,0,0.3)",
};

const addButton: React.CSSProperties = {
  marginTop: "10px",
  background: "#00bcd4",
  border: "none",
  color: "#fff",
  padding: "10px",
  width: "100%",
  borderRadius: "8px",
  cursor: "pointer",
  fontWeight: "bold",
};

const price: React.CSSProperties = {
  marginTop: "5px",
  marginBottom: "10px",
  fontWeight: "bold",
  color: "#00bcd4",
};

const message: React.CSSProperties = {
  textAlign: "center",
  marginTop: "20px",
  color: "#aaa",
};
