// src/pages/dashboard/usuarios/Usuarios.tsx
import { useEffect, useState } from "react";
import api from "../../../services/api";
import { useNavigate } from "react-router-dom";

interface Usuario {
  id: string;
  name: string;
  email: string;
  role: "admin" | "vendedor";
}

export default function Usuarios() {
  const navigate = useNavigate();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);

  const carregar = async () => {
    try {
      const res = await api.get("/usuarios");
      setUsuarios(res.data);
    } catch (err) {
      console.error("Erro ao carregar usuários:", err);
      alert("Falha ao carregar usuários.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregar();
  }, []);

  const editar = (id: string) => {
    navigate(`/dashboard/usuarios/editar/${id}`);
  };

  const excluir = async (id: string) => {
    if (!confirm("Deseja realmente excluir este usuário?")) return;

    try {
      await api.delete(`/usuarios/${id}`);
      alert("Usuário excluído!");
      carregar();
    } catch (err) {
      console.error("Erro ao excluir:", err);
      alert("Falha ao excluir usuário.");
    }
  };

  return (
    <div style={container}>
      <h1 style={title}>Usuários 👤</h1>

      {loading ? (
        <p style={loadingText}>Carregando...</p>
      ) : (
        <div style={grid}>
          {usuarios.map((u) => (
            <div key={u.id} style={card}>
              <h2 style={cardTitle}>{u.name}</h2>
              <p style={cardInfo}>📧 {u.email}</p>
              <p style={cardInfo}>⚡ Cargo: {u.role}</p>

              <button style={buttonEdit} onClick={() => editar(u.id)}>
                ✏️ Editar
              </button>

              <button style={buttonDelete} onClick={() => excluir(u.id)}>
                🗑 Excluir
              </button>
            </div>
          ))}
        </div>
      )}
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

const loadingText: React.CSSProperties = {
  textAlign: "center",
  color: "#80cbc4",
};

const grid: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))",
  gap: 20,
};

const card: React.CSSProperties = {
  background: "#2e2e42",
  borderRadius: 14,
  padding: 20,
  textAlign: "center",
  boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
};

const cardTitle: React.CSSProperties = {
  fontSize: 20,
  fontWeight: "bold",
  marginBottom: 10,
};

const cardInfo: React.CSSProperties = {
  color: "#ccc",
  marginBottom: 6,
};

const buttonEdit: React.CSSProperties = {
  width: "100%",
  background: "#00bcd4",
  padding: 10,
  border: "none",
  borderRadius: 8,
  color: "#fff",
  fontWeight: "bold",
  cursor: "pointer",
  marginTop: 10,
};

const buttonDelete: React.CSSProperties = {
  width: "100%",
  background: "#d63031",
  padding: 10,
  border: "none",
  borderRadius: 8,
  color: "#fff",
  fontWeight: "bold",
  cursor: "pointer",
  marginTop: 10,
};
