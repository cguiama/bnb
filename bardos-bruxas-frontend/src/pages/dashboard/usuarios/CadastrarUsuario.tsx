import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../services/api";

export default function CadastrarUsuario() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"admin" | "vendedor">("vendedor");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    type: "success" | "error" | "";
  }>({
    text: "",
    type: "",
  });

  const handleRegister = async () => {
    if (!name || !email || !password) {
      setMessage({ text: "Preencha todos os campos!", type: "error" });
      return;
    }

    setLoading(true);
    setMessage({ text: "", type: "" });

    try {
      await api.post("/usuarios", {
        name,
        email,
        password,
        role,
      });

      setMessage({
        text: "Usuário criado com sucesso! 🚀",
        type: "success",
      });

      setTimeout(() => {
        navigate("/dashboard/usuarios");
      }, 800);
    } catch (err: any) {
      console.error("Erro ao cadastrar:", err.response?.data || err.message);

      setMessage({
        text:
          err.response?.data?.error ||
          err.response?.data?.message ||
          "Erro ao cadastrar usuário.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        padding: 30,
        minHeight: "100vh",
        background: "linear-gradient(135deg, #1e1e2f, #292945)",
        color: "#fff",
      }}
    >
      <h1 style={{ textAlign: "center", marginBottom: 20, color: "#00bcd4" }}>
        Cadastrar Usuário 👤
      </h1>

      <div
        style={{
          maxWidth: 400,
          margin: "0 auto",
          background: "#2e2e42",
          padding: 30,
          borderRadius: 12,
          boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
        }}
      >
        <label>Nome</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={inputStyle}
        />

        <label style={{ marginTop: 10 }}>E-mail</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={inputStyle}
        />

        <label style={{ marginTop: 10 }}>Senha</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={inputStyle}
        />

        <label style={{ marginTop: 10 }}>Função / Role</label>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as "admin" | "vendedor")}
          style={{
            ...inputStyle,
            cursor: "pointer",
            background: "#444",
          }}
        >
          <option value="vendedor">Vendedor</option>
          <option value="admin">Administrador</option>
        </select>

        <button
          onClick={handleRegister}
          style={{
            ...buttonStyle,
            marginTop: 20,
            opacity: loading ? 0.6 : 1,
            cursor: loading ? "not-allowed" : "pointer",
          }}
          disabled={loading}
        >
          {loading ? "Cadastrando..." : "Cadastrar Usuário"}
        </button>

        {message.text && (
          <div
            style={{
              marginTop: 15,
              padding: 10,
              borderRadius: 8,
              background: message.type === "success" ? "#00b894" : "#d63031",
              textAlign: "center",
            }}
          >
            {message.text}
          </div>
        )}
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px",
  marginTop: 4,
  borderRadius: 8,
  border: "none",
  outline: "none",
  fontSize: 14,
  background: "#444",
  color: "#fff",
};

const buttonStyle: React.CSSProperties = {
  width: "100%",
  padding: 12,
  borderRadius: 8,
  border: "none",
  background: "#00bcd4",
  color: "#fff",
  fontWeight: "bold",
  fontSize: 16,
};
