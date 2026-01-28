import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";

export default function Dashboard() {
  const [user, setUser] = useState<{
    id: string;
    name: string;
    email: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    api
      .get("/auth/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((response) => {
        setUser(response.data);
      })
      .catch(() => {
        localStorage.removeItem("token");
        navigate("/login");
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  if (loading) {
    return <p style={{ color: "#00bcd4" }}>Carregando dados...</p>;
  }

  return (
    <div style={mainContent}>
      {user ? (
        <>
          <h1 style={{ marginBottom: "10px" }}>Bem-vindo(a), {user.name}!</h1>
          <p style={{ color: "#aaa", marginBottom: "30px" }}>
            Você está logado com o e-mail: {user.email}
          </p>

          <div style={{ marginTop: "40px" }}>
            <h2 style={{ marginBottom: "15px" }}>🛍️ Painel de Produtos</h2>
            <p style={{ color: "#ccc", marginBottom: "10px" }}>
              Explore os produtos disponíveis para venda:
            </p>
            <Link to="/dashboard/produtos" style={painelButton}>
              Abrir Painel Principal (PDV)
            </Link>
          </div>
        </>
      ) : (
        <p style={{ color: "#d63031" }}>
          Não foi possível carregar os dados do usuário.
        </p>
      )}
    </div>
  );
}

/* 🎨 Estilos */
const mainContent: React.CSSProperties = {
  padding: "40px",
  color: "#fff",
  fontFamily: "Arial, sans-serif",
};

const painelButton: React.CSSProperties = {
  display: "inline-block",
  padding: "12px 20px",
  borderRadius: "8px",
  background: "#00bcd4",
  color: "#fff",
  textDecoration: "none",
  fontWeight: "bold",
  transition: "0.3s",
};
