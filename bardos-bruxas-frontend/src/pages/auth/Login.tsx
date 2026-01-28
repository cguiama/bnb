import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    type: "success" | "error" | "";
  }>({
    text: "",
    type: "",
  });

  const handleLogin = async () => {
    if (!email || !password) {
      setMessage({ text: "Preencha todos os campos!", type: "error" });
      return;
    }

    setLoading(true);
    setMessage({ text: "", type: "" });

    try {
      const response = await api.post("/auth/login", { email, password });

      const { token, user } = response.data;

      // salva token e usuário (para identificar quem está logado)
      localStorage.setItem("token", token);
      if (user) {
        localStorage.setItem("app_user", JSON.stringify(user));
      }

      setMessage({
        text: `Bem-vindo, ${user?.name ?? "usuário"}! 🚀`,
        type: "success",
      });

      // navega com react-router
      setTimeout(() => {
        navigate("/dashboard");
      }, 800);
    } catch (err: any) {
      console.error("Erro no login:", err.response?.data || err.message);
      setMessage({
        text:
          err.response?.data?.error ||
          err.response?.data?.message ||
          "Falha no login. Verifique suas credenciais.",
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
          width: "320px",
          boxShadow: "0 4px 15px rgba(0, 0, 0, 0.3)",
          textAlign: "center",
        }}
      >
        <h2 style={{ marginBottom: "20px" }}>Entrar</h2>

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
          onClick={handleLogin}
          style={{
            ...buttonStyle,
            opacity: loading ? 0.6 : 1,
            cursor: loading ? "not-allowed" : "pointer",
          }}
          disabled={loading}
        >
          {loading ? "Entrando..." : "Entrar"}
        </button>

        {message.text && (
          <div
            style={{
              marginTop: "15px",
              padding: "10px",
              borderRadius: "8px",
              background: message.type === "success" ? "#00b894" : "#d63031",
              color: "#fff",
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
  margin: "8px 0",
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
  marginTop: "12px",
  borderRadius: "8px",
  border: "none",
  background: "#00bcd4",
  color: "#fff",
  fontWeight: "bold",
};
