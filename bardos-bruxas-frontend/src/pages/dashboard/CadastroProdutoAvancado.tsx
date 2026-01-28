import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function CadastroProdutoAvancado() {
  const navigate = useNavigate();

  const [descricao, setDescricao] = useState("");
  const [codigoBarras, setCodigoBarras] = useState("");
  const [sku, setSku] = useState("");
  const [unidade, setUnidade] = useState("");
  const [custo, setCusto] = useState("");
  const [margem, setMargem] = useState("");
  const [precoSugerido, setPrecoSugerido] = useState("");
  const [arquivo, setArquivo] = useState<File | null>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setArquivo(e.target.files[0]);
    }
  };

  return (
    <div style={container}>
      {/* Botão Voltar */}
      <button onClick={() => navigate(-1)} style={backButton}>
        ⬅ Voltar
      </button>

      <h1 style={title}>Cadastro Avançado de Produto ⚙️</h1>

      <form style={form}>
        <label style={label}>Descrição</label>
        <textarea
          style={textarea}
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          placeholder="Descrição detalhada"
        />

        <label style={label}>Código de Barras</label>
        <input
          style={input}
          type="text"
          value={codigoBarras}
          onChange={(e) => setCodigoBarras(e.target.value)}
        />

        <label style={label}>SKU</label>
        <input
          style={input}
          type="text"
          value={sku}
          onChange={(e) => setSku(e.target.value)}
        />

        <label style={label}>Unidade</label>
        <input
          style={input}
          type="text"
          value={unidade}
          onChange={(e) => setUnidade(e.target.value)}
          placeholder="Ex: UN, KG, LT"
        />

        <label style={label}>Custo</label>
        <input
          style={input}
          type="number"
          value={custo}
          onChange={(e) => setCusto(e.target.value)}
        />

        <label style={label}>Margem (%)</label>
        <input
          style={input}
          type="number"
          value={margem}
          onChange={(e) => setMargem(e.target.value)}
        />

        <label style={label}>Preço Sugerido</label>
        <input
          style={input}
          type="number"
          value={precoSugerido}
          onChange={(e) => setPrecoSugerido(e.target.value)}
        />

        <label style={label}>Imagem</label>
        <input style={inputFile} type="file" onChange={handleUpload} />

        {arquivo && (
          <p style={{ color: "#00bcd4", fontSize: "14px" }}>
            📁 Arquivo selecionado: {arquivo.name}
          </p>
        )}

        <button type="button" style={saveButton}>
          Salvar Dados Avançados 💾
        </button>
      </form>
    </div>
  );
}

/* --- Estilos --- */
const container: React.CSSProperties = {
  padding: "40px",
  minHeight: "100vh",
  background: "linear-gradient(135deg,#1e1e2f,#292945)",
  color: "#fff",
};

const backButton: React.CSSProperties = {
  padding: "10px 16px",
  background: "#444",
  border: "none",
  borderRadius: "8px",
  color: "#fff",
  cursor: "pointer",
  marginBottom: "20px",
  fontSize: "14px",
  fontWeight: "bold",
};

const title: React.CSSProperties = {
  textAlign: "center",
  marginBottom: "30px",
  color: "#00bcd4",
};

const form: React.CSSProperties = {
  maxWidth: "450px",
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

const textarea: React.CSSProperties = {
  padding: "10px",
  borderRadius: "8px",
  border: "none",
  outline: "none",
  minHeight: "80px",
};

const inputFile: React.CSSProperties = {
  color: "#fff",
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
