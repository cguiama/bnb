import {
  createContext,
  useState,
  ReactNode,
  useContext,
  useEffect,
} from "react";
import api from "../services/api";

/* ===========================
   TIPAGENS
=========================== */
export interface Cliente {
  id: string;
  nome: string;
  cpf?: string;
  telefone?: string;
}

export interface VendaProduto {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface VendaContextProps {
  clienteSelecionado: Cliente | null;
  selecionarCliente: (cliente: Cliente | null) => void;

  produtos: VendaProduto[];
  adicionarProduto: (
    produto: Omit<VendaProduto, "quantity">,
    qty?: number
  ) => void;

  diminuirQuantidade: (id: string) => void;
  removerProduto: (id: string) => void;

  limparVenda: () => void;
  finalizarVenda: () => Promise<void>;
  total: number;

  carregandoInicial: boolean;
}

/* ===========================
   CONTEXTO
=========================== */
const VendaContext = createContext<VendaContextProps>({} as VendaContextProps);

/* ===========================
   PROVIDER
=========================== */
export function VendaProvider({ children }: { children: ReactNode }) {
  const [clienteSelecionado, setClienteSelecionadoState] =
    useState<Cliente | null>(null);

  const [vendas, setVendas] = useState<Record<string, VendaProduto[]>>({});
  const [carregandoInicial, setCarregandoInicial] = useState(true);

  /* =============================================
     🔄 CARREGA DADOS DO LOCALSTORAGE UMA VEZ
  ============================================= */
  useEffect(() => {
    const clienteSalvo = localStorage.getItem("clienteSelecionado");
    const vendasSalvas = localStorage.getItem("vendasPorCliente");

    if (clienteSalvo) {
      const cliente = JSON.parse(clienteSalvo);
      cliente.id = String(cliente.id);
      setClienteSelecionadoState(cliente);
    }

    if (vendasSalvas) {
      const parsed = JSON.parse(vendasSalvas);
      const normalizado: Record<string, VendaProduto[]> = {};

      Object.keys(parsed).forEach((k) => {
        normalizado[String(k)] = parsed[k];
      });

      setVendas(normalizado);
    }

    // 🔥 Libera o sistema
    setTimeout(() => setCarregandoInicial(false), 200);
  }, []);

  /* =============================================
     🔒 EVITA SALVAR DURANTE O CARREGAMENTO INICIAL
  ============================================= */
  useEffect(() => {
    if (carregandoInicial) return;

    if (clienteSelecionado) {
      localStorage.setItem(
        "clienteSelecionado",
        JSON.stringify({
          ...clienteSelecionado,
          id: String(clienteSelecionado.id),
        })
      );
    } else {
      localStorage.removeItem("clienteSelecionado");
    }
  }, [clienteSelecionado, carregandoInicial]);

  useEffect(() => {
    if (carregandoInicial) return;
    localStorage.setItem("vendasPorCliente", JSON.stringify(vendas));
  }, [vendas, carregandoInicial]);

  /* =============================================
     CLIENTE SELECIONADO
  ============================================= */
  const selecionarCliente = (cliente: Cliente | null) => {
    if (cliente) {
      const clienteNormalizado = {
        ...cliente,
        id: String(cliente.id),
      };

      setClienteSelecionadoState(clienteNormalizado);

      setVendas((prev) => ({
        ...prev,
        [clienteNormalizado.id]: prev[clienteNormalizado.id] || [],
      }));
    } else {
      setClienteSelecionadoState(null);
    }
  };

  /* =============================================
     CARRINHO ATUAL
  ============================================= */
  const produtos =
    clienteSelecionado && vendas[clienteSelecionado.id]
      ? vendas[clienteSelecionado.id]
      : [];

  /* =============================================
     ADICIONAR PRODUTO
  ============================================= */
  const adicionarProduto = (
    produto: Omit<VendaProduto, "quantity">,
    qty: number = 1
  ) => {
    if (!clienteSelecionado) return;

    const idCliente = clienteSelecionado.id;

    setVendas((prev) => {
      const carrinho = prev[idCliente] || [];
      const existente = carrinho.find((p) => p.id === produto.id);

      let atualizado;

      if (existente) {
        atualizado = carrinho.map((p) =>
          p.id === produto.id ? { ...p, quantity: p.quantity + qty } : p
        );
      } else {
        atualizado = [...carrinho, { ...produto, quantity: qty }];
      }

      return { ...prev, [idCliente]: atualizado };
    });
  };

  /* =============================================
     DIMINUIR QUANTIDADE
  ============================================= */
  const diminuirQuantidade = (id: string) => {
    if (!clienteSelecionado) return;

    const idCliente = clienteSelecionado.id;

    setVendas((prev) => {
      const carrinho = prev[idCliente] || [];

      const atualizado = carrinho.map((p) =>
        p.id === id ? { ...p, quantity: Math.max(1, p.quantity - 1) } : p
      );

      return { ...prev, [idCliente]: atualizado };
    });
  };

  /* =============================================
     REMOVER PRODUTO
  ============================================= */
  const removerProduto = (id: string) => {
    if (!clienteSelecionado) return;

    const idCliente = clienteSelecionado.id;

    setVendas((prev) => ({
      ...prev,
      [idCliente]: (prev[idCliente] || []).filter((p) => p.id !== id),
    }));
  };

  const limparVenda = () => {
    if (!clienteSelecionado) return;

    const idCliente = clienteSelecionado.id;

    setVendas((prev) => ({
      ...prev,
      [idCliente]: [],
    }));
  };

  const total = produtos.reduce((acc, p) => acc + p.price * p.quantity, 0);

  const finalizarVenda = async () => {
    if (!clienteSelecionado) {
      alert("Selecione um cliente.");
      return;
    }

    if (produtos.length === 0) {
      alert("Carrinho vazio.");
      return;
    }

    try {
      await api.post("/vendas", {
        clienteId: clienteSelecionado.id,
        total,
        itens: produtos.map((p) => ({
          produtoId: p.id,
          quantidade: p.quantity,
          precoUnitario: p.price,
        })),
      });

      alert("Venda finalizada!");
      limparVenda();
    } catch (err) {
      console.error(err);
      alert("Erro ao finalizar venda.");
    }
  };

  return (
    <VendaContext.Provider
      value={{
        clienteSelecionado,
        selecionarCliente,
        produtos,
        adicionarProduto,
        diminuirQuantidade,
        removerProduto,
        limparVenda,
        finalizarVenda,
        total,
        carregandoInicial,
      }}
    >
      {children}
    </VendaContext.Provider>
  );
}

export const useVenda = () => useContext(VendaContext);
