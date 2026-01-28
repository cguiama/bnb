import { useState } from "react";
import api from "../../../services/api";

export default function CadastroCliente() {
  const [nome, setNome] = useState("");
  const [cpf, setCpf] = useState("");
  const [telefone, setTelefone] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // 🚀 NÃO precisa enviar headers — o api.ts já adiciona o token
      const res = await api.post("/clientes", {
        nome,
        cpf,
        telefone,
      });

      alert("✅ Cliente cadastrado com sucesso!");
      window.location.href = "/dashboard/clientes";
    } catch (err: any) {
      console.error("Erro ao cadastrar cliente:", err);

      alert(err.response?.data?.error || "❌ Erro ao cadastrar cliente!");
    }
  };

  return (
    <div style={container}>
      <h1 style={title}>Cadastro de Cliente 🧾</h1>

      <form onSubmit={handleSubmit} style={form}>
        <label style={label}>Nome</label>
        <input
          type="text"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          required
          style={input}
        />

        <label style={label}>CPF</label>
        <input
          type="text"
          value={cpf}
          onChange={(e) => setCpf(e.target.value)}
          style={input}
        />

        <label style={label}>Telefone</label>
        <input
          type="text"
          value={telefone}
          onChange={(e) => setTelefone(e.target.value)}
          style={input}
        />

        <button type="submit" style={button}>
          Salvar Cliente 💾
        </button>
      </form>
    </div>
  );
}

/* === Estilos === */
const container: React.CSSProperties = {
  padding: "40px",
  background: "linear-gradient(135deg, #1e1e2f, #292945)",
  minHeight: "100vh",
  color: "#fff",
  fontFamily: "Arial, sans-serif",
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
  boxShadow: "0 4px 15px rgba(0,0,0,0.3)",
};

const label: React.CSSProperties = {
  fontSize: "16px",
};

const input: React.CSSProperties = {
  padding: "10px",
  borderRadius: "8px",
  border: "none",
  outline: "none",
  fontSize: "16px",
};

const button: React.CSSProperties = {
  background: "#00bcd4",
  color: "#fff",
  border: "none",
  padding: "12px",
  borderRadius: "8px",
  fontWeight: "bold",
  cursor: "pointer",
  transition: "0.3s",
};
