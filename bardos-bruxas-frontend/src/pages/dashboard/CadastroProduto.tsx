import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

export default function CadastroProduto() {
  const navigate = useNavigate();

  const [nome, setNome] = useState("");
  const [preco, setPreco] = useState("");
  const [estoque, setEstoque] = useState("");
  const [categoria, setCategoria] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!nome || !preco || !estoque) {
      alert("Preencha nome, preço e estoque!");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await api.post(
        "/produtos",
        {
          name: nome,
          price: Number(preco),
          stock: Number(estoque),
          category: categoria || null,
          image: null,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("✅ Produto cadastrado com sucesso!");
      navigate("/dashboard/produtos");
    } catch (error) {
      console.error(error);
      alert("❌ Erro ao cadastrar produto!");
    }
  };

  return (
    <div style={container}>
      <h1 style={title}>Novo Produto — Geral 🛍️</h1>

      <form onSubmit={handleSubmit} style={form}>
        <label style={label}>Nome do Produto</label>
        <input
          style={input}
          type="text"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder="Ex: Camiseta Mística"
        />

        <label style={label}>Preço</label>
        <input
          style={input}
          type="number"
          value={preco}
          onChange={(e) => setPreco(e.target.value)}
          placeholder="Ex: 49.90"
        />

        <label style={label}>Estoque</label>
        <input
          style={input}
          type="number"
          value={estoque}
          onChange={(e) => setEstoque(e.target.value)}
          placeholder="Ex: 10"
        />

        <label style={label}>Categoria</label>
        <input
          style={input}
          type="text"
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
          placeholder="Ex: Roupas"
        />

        {/* BOTÃO SALVAR */}
        <button type="submit" style={saveButton}>
          Salvar Produto 💾
        </button>

        {/* BOTÃO MAIS → Tela Avançada */}
        <button
          type="button"
          style={moreButton}
          onClick={() => navigate("/dashboard/produtos/cadastrar/mais")}
        >
          Mais opções ➕
        </button>

        {/* BOTÃO VOLTAR */}
        <button type="button" style={backButton} onClick={() => navigate(-1)}>
          ← Voltar
        </button>
      </form>
    </div>
  );
}

/* --- estilos --- */
const container: React.CSSProperties = {
  padding: "40px",
  minHeight: "100vh",
  background: "linear-gradient(135deg,#1e1e2f,#292945)",
  color: "#fff",
};

const title: React.CSSProperties = {
  textAlign: "center",
  marginBottom: "30px",
  color: "#00bcd4",
};

const form: React.CSSProperties = {
  maxWidth: "400px",
  margin: "0 auto",
  display: "flex",
  flexDirection: "column",
  gap: "15px",
  background: "#2e2e42",
  padding: "30px",
  borderRadius: "12px",
};

const label: React.CSSProperties = { fontSize: "16px" };

const input: React.CSSProperties = {
  padding: "10px",
  borderRadius: "8px",
  border: "none",
  outline: "none",
};

const saveButton: React.CSSProperties = {
  padding: "12px",
  background: "#00bcd4",
  borderRadius: "8px",
  color: "#fff",
  border: "none",
  fontWeight: "bold",
  cursor: "pointer",
};

const moreButton: React.CSSProperties = {
  padding: "12px",
  background: "#4caf50",
  borderRadius: "8px",
  color: "#fff",
  border: "none",
  fontWeight: "bold",
  cursor: "pointer",
};

const backButton: React.CSSProperties = {
  padding: "10px",
  background: "#555",
  borderRadius: "8px",
  color: "#fff",
  border: "none",
  fontWeight: "bold",
  cursor: "pointer",
};
