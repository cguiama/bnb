// 🔥 NAO UTILIZADO ESSE ARQUIVO, APENAS PARA TESTES.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

export default function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    type: "success" | "error" | "";
  }>({ text: "", type: "" });

  const handleRegister = async () => {
    if (!name || !email || !password) {
      setMessage({ text: "Preencha todos os campos!", type: "error" });
      return;
    }

    setLoading(true);
    setMessage({ text: "", type: "" });

    try {
      const response = await api.post("/auth/register", {
        name,
        email,
        password,
      });

      const { token } = response.data;

      // 🔥 Salva token automaticamente (opcional)
      localStorage.setItem("token", token);

      setMessage({
        text: "Cadastro realizado com sucesso! 🚀",
        type: "success",
      });

      // 🔥 Navega para dashboard usando React Router
      setTimeout(() => {
        navigate("/dashboard");
      }, 1000);
    } catch (err: any) {
      console.error("Erro ao cadastrar:", err.response?.data || err.message);

      setMessage({
        text:
          err.response?.data?.error ||
          err.response?.data?.message ||
          "Erro ao cadastrar. Verifique os dados.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
        background: "linear-gradient(135deg, #1e1e2f, #292945)",
        color: "#fff",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          background: "#2e2e42",
          padding: "40px",
          borderRadius: "15px",
          width: "300px",
          boxShadow: "0 4px 15px rgba(0, 0, 0, 0.3)",
          textAlign: "center",
        }}
      >
        <h2 style={{ marginBottom: "20px" }}>Criar Conta</h2>

        <input
          type="text"
          placeholder="Nome completo"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={inputStyle}
        />

        <input
          type="email"
          placeholder="E-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={inputStyle}
        />

        <input
          type="password"
          placeholder="Senha"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={inputStyle}
        />

        <button
          onClick={handleRegister}
          style={{
            ...buttonStyle,
            opacity: loading ? 0.6 : 1,
            cursor: loading ? "not-allowed" : "pointer",
          }}
          disabled={loading}
        >
          {loading ? "Cadastrando..." : "Cadastrar"}
        </button>

        {message.text && (
          <div
            style={{
              marginTop: "15px",
              padding: "10px",
              borderRadius: "8px",
              background: message.type === "success" ? "#00b894" : "#d63031",
              color: "#fff",
              transition: "all 0.3s ease",
              animation: "fadeIn 0.5s ease-in-out",
            }}
          >
            {message.text}
          </div>
        )}

        <p style={{ marginTop: "20px" }}>
          Já tem uma conta?{" "}
          <a href="/login" style={{ color: "#00bcd4" }}>
            Entrar
          </a>
        </p>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px",
  margin: "5px 0",
  borderRadius: "8px",
  border: "none",
  outline: "none",
  fontSize: "14px",
  background: "#444",
  color: "#fff",
};

const buttonStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px",
  marginTop: "10px",
  borderRadius: "8px",
  border: "none",
  background: "#00bcd4",
  color: "#fff",
  fontWeight: "bold",
  transition: "0.3s",
};
