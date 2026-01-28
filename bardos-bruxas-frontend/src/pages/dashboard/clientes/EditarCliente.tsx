import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../../services/api";

export default function EditarCliente() {
  const navigate = useNavigate();
  const { id } = useParams(); // sempre string

  const [nome, setNome] = useState("");
  const [cpf, setCpf] = useState("");
  const [telefone, setTelefone] = useState("");
  const [loading, setLoading] = useState(true);

  /* ==========================================================
     🔄 CARREGAR CLIENTE (CORRIGIDO)
  ========================================================== */
  useEffect(() => {
    const carregar = async () => {
      try {
        if (!id) {
          alert("ID inválido!");
          navigate("/dashboard/clientes");
          return;
        }

        const response = await api.get(`/clientes/${id}`);
        const c = response.data;

        setNome(c.nome || "");
        setCpf(c.cpf || "");
        setTelefone(c.telefone || "");
      } catch (error) {
        console.error("Erro ao carregar cliente:", error);
        alert("Erro ao carregar cliente! Verifique se o ID existe.");
      } finally {
        setLoading(false);
      }
    };

    carregar();
  }, [id, navigate]);

  /* ==========================================================
     💾 SALVAR ALTERAÇÕES
  ========================================================== */
  const handleSalvar = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await api.put(`/clientes/${id}`, {
        nome,
        cpf,
        telefone,
      });

      alert("Cliente atualizado!");
      navigate("/dashboard/clientes");
    } catch (err: unknown) {
      const error = err as any;
      console.error(error);
      alert("❌ Erro ao atualizar cliente!");
    }
  };

  /* ==========================================================
     ❌ EXCLUIR CLIENTE
  ========================================================== */
  const handleExcluir = async () => {
    if (!confirm("Deseja realmente excluir este cliente?")) return;

    try {
      await api.delete(`/clientes/${id}`);
      alert("Cliente excluído!");
      navigate("/dashboard/clientes");
    } catch (err: unknown) {
      const error = err as any;
      console.error(error);
      alert("❌ Não foi possível excluir o cliente!");
    }
  };

  if (loading) return <p style={{ padding: 30 }}>Carregando...</p>;

  return (
    <div style={container}>
      <h1 style={title}>Editar Cliente ✏️</h1>

      <form onSubmit={handleSalvar} style={form}>
        <label style={label}>Nome</label>
        <input
          type="text"
          style={input}
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          required
        />

        <label style={label}>CPF</label>
        <input
          type="text"
          style={input}
          value={cpf}
          onChange={(e) => setCpf(e.target.value)}
        />

        <label style={label}>Telefone</label>
        <input
          type="text"
          style={input}
          value={telefone}
          onChange={(e) => setTelefone(e.target.value)}
        />

        <button style={buttonSalvar} type="submit">
          💾 Salvar Alterações
        </button>

        <button style={buttonExcluir} type="button" onClick={handleExcluir}>
          🗑 Excluir Cliente
        </button>
      </form>
    </div>
  );
}

/* 🎨 ESTILOS */

const container: React.CSSProperties = {
  padding: "30px",
  minHeight: "100vh",
  background: "linear-gradient(135deg, #1e1e2f, #292945)",
  color: "#fff",
};

const title: React.CSSProperties = {
  textAlign: "center",
  fontSize: "26px",
  marginBottom: "20px",
  color: "#00bcd4",
};

const form: React.CSSProperties = {
  maxWidth: "400px",
  margin: "0 auto",
  background: "#2e2e42",
  padding: "30px",
  borderRadius: "12px",
  display: "flex",
  flexDirection: "column",
  gap: "15px",
};

const label: React.CSSProperties = {
  fontWeight: "bold",
};

const input: React.CSSProperties = {
  padding: "10px",
  borderRadius: "8px",
  border: "none",
  background: "#444",
  color: "#fff",
};

const buttonSalvar: React.CSSProperties = {
  background: "#00bcd4",
  padding: "12px",
  borderRadius: "8px",
  cursor: "pointer",
  color: "#fff",
  fontWeight: "bold",
  border: "none",
};

const buttonExcluir: React.CSSProperties = {
  background: "#d63031",
  padding: "12px",
  borderRadius: "8px",
  cursor: "pointer",
  color: "#fff",
  fontWeight: "bold",
  border: "none",
  marginTop: 6,
};
