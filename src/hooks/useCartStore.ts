import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "@/types";

interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, variantId?: string) => void;
  updateQuantity: (productId: string, quantity: number, variantId?: string) => void;
  clear: () => void;
  setItems: (items: CartItem[]) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) => {
        const items = get().items;
        const existingIndex = items.findIndex(
          (cartItem) =>
            cartItem.productId === item.productId &&
            cartItem.variantId === item.variantId,
        );

        if (existingIndex !== -1) {
          const updated = [...items];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: Math.min(
              updated[existingIndex].quantity + item.quantity,
              item.stock,
            ),
          };
          set({ items: updated });
        } else {
          set({ items: [...items, item] });
        }
      },
      removeItem: (productId, variantId) => {
        set({
          items: get().items.filter(
            (item) =>
              item.productId !== productId ||
              (variantId && item.variantId !== variantId),
          ),
        });
      },
      updateQuantity: (productId, quantity, variantId) => {
        set({
          items: get().items.map((item) => {
            if (
              item.productId === productId &&
              (variantId ? item.variantId === variantId : true)
            ) {
              return { ...item, quantity: Math.max(1, Math.min(quantity, item.stock)) };
            }
            return item;
          }),
        });
      },
      clear: () => set({ items: [] }),
      setItems: (items) => set({ items }),
    }),
    {
      name: "next-commerce-cart",
    },
  ),
);



