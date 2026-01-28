import { Outlet, Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

/* Helper para ler usuário do localStorage */
function getLocalUser(): { id?: string; name?: string; role?: string } | null {
  try {
    const raw = localStorage.getItem("app_user");
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function DashboardLayout() {
  const navigate = useNavigate();

  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [menuOpen, setMenuOpen] = useState(!isMobile);
  const [clock, setClock] = useState("");

  const [user, setUser] = useState<{ name?: string; role?: string }>({});

  /* Verifica token e carrega user */
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const u = getLocalUser();
    setUser({ name: u?.name ?? "", role: u?.role ?? "" });
  }, [navigate]);

  /* Relógio */
  useEffect(() => {
    const timer = setInterval(
      () => setClock(new Date().toLocaleTimeString("pt-BR", { hour12: false })),
      1000
    );
    return () => clearInterval(timer);
  }, []);

  /* Responsivo */
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      setMenuOpen(!mobile);
    };
    handleResize();

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("app_user");
    navigate("/login");
  };

  return (
    <div style={layout}>
      {/* NAVBAR */}
      <header style={{ ...navbar, ...(isMobile ? navbarMobile : {}) }}>
        {/* Mobile menu btn */}
        {isMobile && (
          <button style={menuButton} onClick={() => setMenuOpen(!menuOpen)}>
            ☰
          </button>
        )}

        {/* MOBILE */}
        {isMobile ? (
          <>
            {/* Título esquerda */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginLeft: 10,
              }}
            >
              <h2
                style={{
                  color: "#00bcd4",
                  fontSize: 16,
                  fontWeight: "bold",
                  whiteSpace: "nowrap",
                }}
              >
                PDV Bardos & Bruxas
              </h2>
            </div>

            {/* Direita */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                justifyContent: "center",
                gap: 4,
              }}
            >
              <span style={{ fontSize: 12, fontWeight: "bold" }}>{clock}</span>

              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {user.name && (
                  <div style={{ ...mobileUserBadge, alignSelf: "flex-end" }}>
                    <strong>{user.name}</strong>
                  </div>
                )}

                <button style={mobileButton} onClick={logout}>
                  🔓 Sair
                </button>
              </div>
            </div>
          </>
        ) : (
          /* DESKTOP */
          <>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <h2 style={navbarTitle}>PDV Bardos & Bruxas</h2>

              {user.name && (
                <div style={userBadge}>
                  <strong>{user.name}</strong>
                </div>
              )}
            </div>

            <div style={navbarRight}>
              <span style={clockStyle}>{clock}</span>

              <button style={logoutBtnTop} onClick={logout}>
                🔓 Sair
              </button>
            </div>
          </>
        )}
      </header>

      {/* SIDEBAR */}
      <aside
        style={{
          ...sidebar,
          transform: isMobile
            ? menuOpen
              ? "translateX(0)"
              : "translateX(-260px)"
            : "translateX(0)",
        }}
      >
        <h2 style={logo}>🧙‍♂️ Bardos & Bruxas 🧙‍♀️</h2>

        <nav style={nav}>
          <Link style={link} to="/dashboard" onClick={() => setMenuOpen(false)}>
            🏠 Início
          </Link>

          <Link
            style={link}
            to="/dashboard/produtos"
            onClick={() => setMenuOpen(false)}
          >
            🛒 Produtos
          </Link>

          <Link
            style={link}
            to="/dashboard/produtos/cadastrar"
            onClick={() => setMenuOpen(false)}
          >
            ➕ Novo Produto
          </Link>

          <Link
            style={link}
            to="/dashboard/clientes"
            onClick={() => setMenuOpen(false)}
          >
            👥 Clientes
          </Link>

          <Link
            style={link}
            to="/dashboard/clientes/cadastrar"
            onClick={() => setMenuOpen(false)}
          >
            ➕ Novo Cliente
          </Link>

          <Link
            style={link}
            to="/dashboard/carrinho"
            onClick={() => setMenuOpen(false)}
          >
            🧾 Carrinho
          </Link>

          <Link
            style={link}
            to="/dashboard/checkout"
            onClick={() => setMenuOpen(false)}
          >
            💰 Fechamento
          </Link>

          {/* SOMENTE ADMIN */}
          {user.role === "admin" && (
            <>
              <Link
                style={link}
                to="/dashboard/usuarios"
                onClick={() => setMenuOpen(false)}
              >
                👤 Usuários
              </Link>

              <Link
                style={link}
                to="/dashboard/usuarios/cadastrar"
                onClick={() => setMenuOpen(false)}
              >
                ➕ Novo Usuário
              </Link>

              {/* RELATÓRIOS */}
              <Link
                style={link}
                to="/dashboard/relatorios"
                onClick={() => setMenuOpen(false)}
              >
                📊 Relatórios
              </Link>

              {/* ESTOQUE */}
              <Link
                style={link}
                to="/dashboard/estoque"
                onClick={() => setMenuOpen(false)}
              >
                📦 Estoque
              </Link>
            </>
          )}
        </nav>

        <button style={logoutButton} onClick={logout}>
          Sair da Conta
        </button>
      </aside>

      {/* CONTEÚDO */}
      <main style={mainContent(isMobile)}>
        <Outlet />
      </main>

      {isMobile && menuOpen && (
        <div style={overlay} onClick={() => setMenuOpen(false)} />
      )}
    </div>
  );
}

/* ============ ESTILOS ============ */

const layout: React.CSSProperties = {
  width: "100vw",
  height: "100vh",
  background: "linear-gradient(135deg, #1e1e2f, #292945)",
  color: "#fff",
  overflow: "hidden",
  boxSizing: "border-box",
};

const navbar: React.CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  height: "65px",
  width: "100%",
  background: "#252539",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: "0 20px",
  zIndex: 200,
  boxShadow: "0 2px 6px rgba(0,0,0,0.4)",
  boxSizing: "border-box",
};

const navbarMobile: React.CSSProperties = {
  padding: "0 10px",
  height: "60px",
};

const menuButton: React.CSSProperties = {
  background: "#00bcd4",
  border: "none",
  padding: "8px 10px",
  borderRadius: 6,
  color: "#fff",
  cursor: "pointer",
};

const navbarTitle: React.CSSProperties = {
  fontSize: 18,
  fontWeight: "bold",
  color: "#00bcd4",
};

const navbarRight: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 15,
};

const clockStyle: React.CSSProperties = {
  fontSize: 16,
  fontWeight: "bold",
};

const mobileButton: React.CSSProperties = {
  background: "#444",
  border: "none",
  borderRadius: 6,
  padding: "6px 10px",
  fontSize: 12,
  color: "#fff",
  cursor: "pointer",
};

const logoutBtnTop: React.CSSProperties = {
  background: "#444",
  padding: "8px 14px",
  borderRadius: 6,
  border: "none",
  color: "#fff",
  cursor: "pointer",
};

const mobileUserBadge: React.CSSProperties = {
  background: "#1f2a33",
  padding: "4px 6px",
  borderRadius: 6,
  fontSize: 12,
};

const userBadge: React.CSSProperties = {
  background: "#1f2a33",
  padding: "6px 10px",
  borderRadius: 8,
  color: "#fff",
  fontSize: 14,
};

const sidebar: React.CSSProperties = {
  position: "fixed",
  top: 65,
  left: 0,
  width: 250,
  height: "100%",
  background: "#2e2e42",
  color: "#fff",
  padding: "25px 20px",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  transition: "transform 0.3s ease",
  zIndex: 150,
  boxSizing: "border-box",
};

const logo: React.CSSProperties = {
  textAlign: "center" as const,
  marginBottom: 30,
  color: "#00bcd4",
};

const nav: React.CSSProperties = {
  display: "flex",
  flexDirection: "column" as const,
  gap: 15,
};

const link: React.CSSProperties = {
  textDecoration: "none",
  padding: "8px",
  color: "#fff",
  fontSize: 16,
};

const logoutButton: React.CSSProperties = {
  background: "#d63031",
  padding: 10,
  borderRadius: 8,
  border: "none",
  color: "#fff",
  cursor: "pointer",
  marginTop: 20,
};

const mainContent = (isMobile: boolean): React.CSSProperties => ({
  marginTop: 65,
  marginLeft: isMobile ? 0 : 250,
  padding: 20,
  width: isMobile ? "100%" : "calc(100% - 250px)",
  height: "calc(100vh - 65px)",
  overflowY: "auto",
  overflowX: "hidden",
  boxSizing: "border-box",
});

const overlay: React.CSSProperties = {
  position: "fixed",
  top: 65,
  left: 0,
  width: "100vw",
  height: "100vh",
  background: "rgba(0,0,0,0.5)",
  zIndex: 100,
};
