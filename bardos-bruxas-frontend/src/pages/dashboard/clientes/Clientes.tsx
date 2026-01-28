// src/pages/dashboard/clientes/Clientes.tsx

import { useEffect, useState } from "react";
import api from "../../../services/api";
import { useVenda } from "../../../context/VendaContext";
import { useNavigate } from "react-router-dom";
import { eventBus } from "../../../utils/eventBus";

interface Cliente {
  id: string;
  nome: string;
  cpf?: string;
  telefone?: string;
}

export default function Clientes() {
  const navigate = useNavigate();
  const { selecionarCliente } = useVenda();

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // Estado local de "carrinho aberto"
  const [carrinhosAbertos, setCarrinhosAbertos] = useState<Record<string, boolean>>({});

  /* ============================================================
     1) Carrega lista de clientes
  ============================================================ */
  useEffect(() => {
    api
      .get("/clientes")
      .then((res) => setClientes(res.data))
      .catch((err) => console.error("Erro ao buscar clientes:", err))
      .finally(() => setLoading(false));
  }, []);

  /* ============================================================
     2) Função para recarregar carrinho real (back-end)
  ============================================================ */
  async function recarregarCarrinho(clienteId: string) {
    try {
      const res = await api.get(`/cart/${clienteId}`);
      const temItens = res.data?.items?.length > 0;

      setCarrinhosAbertos((prev) => ({
        ...prev,
        [clienteId]: temItens,
      }));
    } catch (err) {
      console.warn("Erro recarregar carrinho:", err);
    }
  }

  /* ============================================================
     3) Carrega estado inicial dos carrinhos
  ============================================================ */
  useEffect(() => {
    if (clientes.length === 0) return;

    async function carregarTodos() {
      const mapa: Record<string, boolean> = {};

      for (const cliente of clientes) {
        try {
          const res = await api.get(`/cart/${cliente.id}`);
          mapa[cliente.id] = res.data?.items?.length > 0;
        } catch {
          mapa[cliente.id] = false;
        }
      }

      setCarrinhosAbertos(mapa);
    }

    carregarTodos();
  }, [clientes]);

  /* ============================================================
     4) REAL-TIME — Listener do evento cartUpdated
  ============================================================ */
  useEffect(() => {
    const handle = async (payload: any) => {
      if (!payload?.cart?.clienteId) return;

      const clienteId = payload.cart.clienteId;
      await recarregarCarrinho(clienteId); // recarrega somente o afetado
    };

    eventBus.on("cartUpdated", handle);
    return () => eventBus.off("cartUpdated", handle);
  }, []);

  /* ============================================================
     5) FALLBACK AUTOMÁTICO (mobile) — polling leve a cada 3s
        Só roda quando a tela está visível.
  ============================================================ */
  useEffect(() => {
    let timer: number;

    function isVisible() {
      return document.visibilityState === "visible";
    }

    async function poll() {
      if (!isVisible()) return;

      for (const cliente of clientes) {
        await recarregarCarrinho(cliente.id);
      }
    }

    timer = window.setInterval(poll, 3000);
    return () => clearInterval(timer);
  }, [clientes]);

  /* ============================================================
     Renderização
  ============================================================ */

  const filtered = clientes.filter((c) =>
    c.nome.toLowerCase().includes(search.toLowerCase())
  );

  const selecionar = (cliente: Cliente) => {
    selecionarCliente(cliente);
    navigate("/dashboard/produtos");
  };

  const editar = (cliente: Cliente) => {
    selecionarCliente(cliente);
    navigate(`/dashboard/clientes/editar/${cliente.id}`);
  };

  return (
    <div style={container}>
      <h1 style={title}>Clientes 👥</h1>

      <input
        placeholder="Buscar cliente..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={searchInput}
      />

      {loading && <p style={loadingText}>Carregando clientes...</p>}

      <div style={grid}>
        {filtered.map((c) => {
          const temCarrinho = carrinhosAbertos[c.id] === true;

          return (
            <div
              key={c.id}
              style={{ ...card, ...(temCarrinho ? cardDestaque : {}) }}
            >
              <h2 style={cardTitle}>{c.nome}</h2>
              <p style={cardInfo}>CPF: {c.cpf || "—"}</p>
              <p style={cardInfo}>📞 {c.telefone || "Sem telefone"}</p>

              {temCarrinho && (
                <div style={badge}>Carrinho em aberto</div>
              )}

              <button style={buttonAdd} onClick={() => selecionar(c)}>
                ➕ Selecionar
              </button>

              <button style={buttonEdit} onClick={() => editar(c)}>
                ✏️ Editar Cliente
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ====== ESTILOS ====== */

const container: React.CSSProperties = {
  padding: 30,
  background: "linear-gradient(135deg,#1e1e2f,#292945)",
  minHeight: "100vh",
  color: "#fff",
  fontFamily: "Arial, sans-serif",
};

const title: React.CSSProperties = {
  textAlign: "center",
  marginBottom: 20,
  fontSize: 26,
  color: "#00bcd4",
};

const searchInput: React.CSSProperties = {
  width: "100%",
  maxWidth: 400,
  padding: 10,
  borderRadius: 8,
  border: "none",
  outline: "none",
  background: "#444",
  color: "#fff",
  margin: "0 auto 20px auto",
  display: "block",
};

const grid: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill,minmax(250px,1fr))",
  gap: 20,
};

const card: React.CSSProperties = {
  background: "#2e2e42",
  borderRadius: 14,
  padding: 20,
  textAlign: "center",
  boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
  position: "relative",
  transition: "0.25s",
};

const cardDestaque: React.CSSProperties = {
  border: "2px solid #ff0000ff",
  boxShadow: "0 0 14px rgba(0,234,255,0.7)",
};

const badge: React.CSSProperties = {
  marginTop: 10,
  background: "#00eaff",
  color: "#000",
  padding: "4px 10px",
  borderRadius: 10,
  fontSize: 12,
  fontWeight: "bold",
};

const cardTitle: React.CSSProperties = {
  fontSize: 20,
  fontWeight: "bold",
  marginBottom: 10,
};

const cardInfo: React.CSSProperties = {
  fontSize: 14,
  color: "#bbb",
  margin: "4px 0",
};

const buttonAdd: React.CSSProperties = {
  width: "100%",
  background: "#00bcd4",
  border: "none",
  padding: 10,
  fontSize: 16,
  color: "#fff",
  borderRadius: 8,
  cursor: "pointer",
  fontWeight: "bold",
  marginTop: 10,
};

const buttonEdit: React.CSSProperties = {
  width: "100%",
  background: "#444",
  border: "1px solid #777",
  padding: 9,
  fontSize: 15,
  color: "#fff",
  borderRadius: 8,
  cursor: "pointer",
  marginTop: 10,
};

const loadingText: React.CSSProperties = {
  textAlign: "center",
  marginTop: 20,
  color: "#80cbc4",
};
