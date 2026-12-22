import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      lastAddedToast: null,

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((s) => ({ isOpen: !s.isOpen })),

      addItem: (perfume, sizeLabel = '50ml', quantity = 1) => {
        const sizeObj =
          perfume.sizes.find((s) => s.label === sizeLabel) || perfume.sizes[0];
        const unitPrice = sizeObj.price;
        const key = `${perfume.id}-${sizeObj.label}`;

        set((state) => {
          const existing = state.items.find((item) => item.key === key);
          let nextItems;
          if (existing) {
            nextItems = state.items.map((item) =>
              item.key === key
                ? { ...item, quantity: item.quantity + quantity }
                : item
            );
          } else {
            nextItems = [
              ...state.items,
              {
                key,
                perfumeId: perfume.id,
                slug: perfume.slug,
                name: perfume.name,
                collection: perfume.collection,
                image: perfume.image,
                size: sizeObj.label,
                unitPrice,
                quantity,
              },
            ];
          }
          return {
            items: nextItems,
            lastAddedToast: {
              id: Date.now(),
              name: perfume.name,
              size: sizeObj.label,
              quantity,
            },
          };
        });
      },

      clearToast: () => set({ lastAddedToast: null }),

      removeItem: (key) =>
        set((state) => ({
          items: state.items.filter((item) => item.key !== key),
        })),

      updateQuantity: (key, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter((item) => item.key !== key),
            };
          }
          return {
            items: state.items.map((item) =>
              item.key === key ? { ...item, quantity } : item
            ),
          };
        }),

      increaseQuantity: (key) => {
        const item = get().items.find((i) => i.key === key);
        if (item) get().updateQuantity(key, item.quantity + 1);
      },

      decreaseQuantity: (key) => {
        const item = get().items.find((i) => i.key === key);
        if (item) get().updateQuantity(key, item.quantity - 1);
      },

      changeItemSize: (oldKey, perfume, newSizeLabel) => {
        const oldItem = get().items.find((i) => i.key === oldKey);
        if (!oldItem || oldItem.size === newSizeLabel) return;
        const sizeObj =
          perfume.sizes.find((s) => s.label === newSizeLabel) || perfume.sizes[0];
        const newKey = `${perfume.id}-${sizeObj.label}`;

        set((state) => {
          const targetExists = state.items.find((i) => i.key === newKey);
          if (targetExists) {
            return {
              items: state.items
                .filter((i) => i.key !== oldKey)
                .map((i) =>
                  i.key === newKey
                    ? { ...i, quantity: i.quantity + oldItem.quantity }
                    : i
                ),
            };
          }
          return {
            items: state.items.map((i) =>
              i.key === oldKey
                ? {
                    ...i,
                    key: newKey,
                    size: sizeObj.label,
                    unitPrice: sizeObj.price,
                  }
                : i
            ),
          };
        });
      },

      clearCart: () => set({ items: [] }),

      getTotalCount: () =>
        get().items.reduce((sum, item) => sum + item.quantity, 0),

      getSubtotal: () =>
        get().items.reduce(
          (sum, item) => sum + item.unitPrice * item.quantity,
          0
        ),
    }),
    {
      name: 'velora-perfumes-cart-v1',
      partialize: (state) => ({ items: state.items }),
    }
  )
);
