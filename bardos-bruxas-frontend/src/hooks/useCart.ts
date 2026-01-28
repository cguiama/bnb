// src/hooks/useCart.ts
import { useCallback, useEffect, useRef, useState } from "react";
import api from "../services/api";
import { useVenda } from "../context/VendaContext";
import { eventBus } from "../utils/eventBus";
import { useSocket } from "./useSocket";

export interface CartProduct {
  id: string;
  name: string;
  price: number;
}

export interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  product: CartProduct;
  addedAt?: string; // 🔥 Data local (frontend)
}

export interface CartResponse {
  id: string | null;
  clienteId: string;
  items: CartItem[];
  total: number;
}

export function useCart() {
  const { clienteSelecionado } = useVenda();

  const [cart, setCart] = useState<CartResponse>({
    id: null,
    clienteId: "",
    items: [],
    total: 0,
  });

  const [loading, setLoading] = useState(false);

  // controla se recebemos evento realtime
  const lastSocketUpdateAt = useRef<number>(0);

  // ===========================
  // LOAD CART
  // ===========================
  const loadCart = useCallback(async () => {
    if (!clienteSelecionado) {
      setCart({ id: null, clienteId: "", items: [], total: 0 });
      return;
    }

    try {
      setLoading(true);

      const res = await api.get<CartResponse>(
        `/cart/${clienteSelecionado.id}`
      );

      // 🔥 ENRIQUECE ITENS COM addedAt (FRONTEND ONLY)
      setCart({
        ...res.data,
        items: res.data.items.map((item) => ({
          ...item,
          addedAt: item.addedAt ?? new Date().toISOString(),
        })),
      });

      console.log("🔥 loadCart()", res.data);
    } catch (err) {
      console.error("Erro carregar carrinho:", err);
    } finally {
      setLoading(false);
    }
  }, [clienteSelecionado]);

  // ===========================
  // REALTIME SOCKET
  // ===========================
  useSocket({
    clientId: clienteSelecionado?.id,
    onCartUpdated: () => {
      lastSocketUpdateAt.current = Date.now();
      loadCart();
    },
  });

  // ===========================
  // MUTATION WRAPPER (fallback)
  // ===========================
  const mutateWithRealtimeFallback = async (
    fn: () => Promise<any>,
    timeoutMs = 800
  ) => {
    const before = lastSocketUpdateAt.current;

    await fn(); // executa mutação

    const calledAt = Date.now();
    await new Promise((resolve) => setTimeout(resolve, timeoutMs));

    const noRealtime =
      lastSocketUpdateAt.current <= before ||
      lastSocketUpdateAt.current < calledAt;

    if (noRealtime) {
      console.log("⚠ Sem realtime → fallback loadCart()");
      await loadCart();
    }
  };

  // ===========================
  // AÇÕES DO CARRINHO
  // ===========================
  const addToCart = async (productId: string) => {
    if (!clienteSelecionado) return;

    await mutateWithRealtimeFallback(() =>
      api.post("/cart/add", {
        clienteId: clienteSelecionado.id,
        productId,
      })
    );
  };

  const increase = async (itemId: string) => {
    const item = cart.items.find((i) => i.id === itemId);
    if (!item) return;

    await mutateWithRealtimeFallback(() =>
      api.put("/cart/item/update", {
        itemId,
        quantity: item.quantity + 1,
      })
    );
  };

  const decrease = async (itemId: string) => {
    const item = cart.items.find((i) => i.id === itemId);
    if (!item) return;

    const newQty = Math.max(1, item.quantity - 1);

    await mutateWithRealtimeFallback(() =>
      api.put("/cart/item/update", {
        itemId,
        quantity: newQty,
      })
    );
  };

  // ✅ Atualiza quantidade exata
  const updateQuantity = async (itemId: string, newQty: number) => {
    if (newQty < 1) return;

    await mutateWithRealtimeFallback(() =>
      api.put("/cart/item/update", {
        itemId,
        quantity: newQty,
      })
    );
  };

  const removeItem = async (itemId: string) => {
    await mutateWithRealtimeFallback(() =>
      api.delete(`/cart/item/${itemId}`)
    );
  };

  const clear = async () => {
    if (!clienteSelecionado) return;

    await mutateWithRealtimeFallback(() =>
      api.delete(`/cart/clear/${clienteSelecionado.id}`)
    );
  };

  // ===========================
  // EVENTBUS FALLBACK
  // ===========================
  useEffect(() => {
    const handler = () => {
      lastSocketUpdateAt.current = Date.now();
      loadCart();
    };

    eventBus.on("cartUpdated", handler);
    return () => eventBus.off("cartUpdated", handler);
  }, [loadCart]);

  // ===========================
  // CARREGAR AO TROCAR CLIENTE
  // ===========================
  useEffect(() => {
    loadCart();
  }, [clienteSelecionado, loadCart]);

  return {
    cart,
    loading,
    total: cart.total ?? 0,
    addToCart,
    increase,
    decrease,
    updateQuantity,
    removeItem,
    clear,
    loadCart,
  };
}
