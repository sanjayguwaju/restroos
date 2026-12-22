import type { MenuItem } from "@/services/menuService";
import { createContext, useContext, useState, type ReactNode } from "react";

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  tableId: number | null;
  setTableId: (id: number | null) => void;
  addItem: (item: MenuItem) => void;
  updateQty: (menuItemId: number, qty: number) => void;
  removeItem: (menuItemId: number) => void;
  clearCart: () => void;
  totalCount: number;
  subtotal: number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [tableId, setTableId] = useState<number | null>(null);

  const addItem = (menuItem: MenuItem) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.menuItem.id === menuItem.id);
      if (existing) {
        return prev.map((i) =>
          i.menuItem.id === menuItem.id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      return [...prev, { menuItem, quantity: 1 }];
    });
  };

  const updateQty = (menuItemId: number, qty: number) => {
    if (qty <= 0) {
      setItems((prev) => prev.filter((i) => i.menuItem.id !== menuItemId));
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.menuItem.id === menuItemId ? { ...i, quantity: qty } : i)),
    );
  };

  const removeItem = (menuItemId: number) => {
    setItems((prev) => prev.filter((i) => i.menuItem.id !== menuItemId));
  };

  const clearCart = () => setItems([]);

  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce(
    (sum, i) => sum + Number(i.menuItem.price) * i.quantity,
    0,
  );

  return (
    <CartContext.Provider
      value={{
        items,
        tableId,
        setTableId,
        addItem,
        updateQty,
        removeItem,
        clearCart,
        totalCount,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside a CartProvider");
  return ctx;
}
