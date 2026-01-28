// src/pages/dashboard/usuarios/EditarUsuario.tsx
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../../services/api";

export default function EditarUsuario() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("vendedor");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const carregar = async () => {
      try {
        const response = await api.get(`/usuarios/${id}`);
        const u = response.data;

        setName(u.name);
        setEmail(u.email);
        setRole(u.role);
      } catch (error) {
        alert("Erro ao carregar usuário!");
        navigate("/dashboard/usuarios");
      } finally {
        setLoading(false);
      }
    };

    carregar();
  }, [id, navigate]);

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await api.put(`/usuarios/${id}`, {
        name,
        email,
        role,
      });

      alert("Usuário atualizado!");
      navigate("/dashboard/usuarios");
    } catch (err) {
      alert("Erro ao atualizar usuário.");
      console.error(err);
    }
  };

  const excluir = async () => {
    if (!confirm("Tem certeza que deseja excluir este usuário?")) return;

    try {
      await api.delete(`/usuarios/${id}`);
      alert("Usuário excluído!");
      navigate("/dashboard/usuarios");
    } catch (err) {
      alert("Erro ao excluir.");
      console.error(err);
    }
  };

  if (loading) return <p style={{ padding: 20 }}>Carregando...</p>;

  return (
    <div style={container}>
      <h1 style={title}>Editar Usuário ✏️</h1>

      <form onSubmit={salvar} style={form}>
        <label style={label}>Nome</label>
        <input
          style={input}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <label style={label}>Email</label>
        <input
          style={input}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label style={label}>Cargo</label>
        <select
          style={input}
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="admin">Administrador</option>
          <option value="vendedor">Vendedor</option>
        </select>

        <button style={buttonSalvar} type="submit">
          💾 Salvar
        </button>

        <button type="button" style={buttonExcluir} onClick={excluir}>
          🗑 Excluir
        </button>
      </form>
    </div>
  );
}

/* Estilos */
const container: React.CSSProperties = {
  padding: 30,
  minHeight: "100vh",
  background: "linear-gradient(135deg,#1e1e2f,#292945)",
  color: "#fff",
};

const title: React.CSSProperties = {
  textAlign: "center",
  marginBottom: 20,
  fontSize: 26,
  color: "#00bcd4",
};

const form: React.CSSProperties = {
  maxWidth: 400,
  margin: "0 auto",
  background: "#2e2e42",
  padding: 25,
  borderRadius: 12,
  display: "flex",
  flexDirection: "column",
  gap: 12,
};

const label: React.CSSProperties = { fontWeight: "bold" };

const input: React.CSSProperties = {
  padding: 10,
  borderRadius: 8,
  border: "none",
  background: "#444",
  color: "#fff",
};

const buttonSalvar: React.CSSProperties = {
  background: "#00bcd4",
  padding: 12,
  borderRadius: 8,
  border: "none",
  color: "#fff",
  cursor: "pointer",
  marginTop: 10,
};

const buttonExcluir: React.CSSProperties = {
  background: "#d63031",
  padding: 12,
  borderRadius: 8,
  border: "none",
  color: "#fff",
  cursor: "pointer",
  marginTop: 6,
};
