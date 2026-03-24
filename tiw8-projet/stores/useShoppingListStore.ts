import { create } from "zustand";

interface ShoppingItem {
  id: string;
  label: string;
  checked: boolean;
}

interface ShoppingListStore {
  items: ShoppingItem[];
  setItems: (items: ShoppingItem[]) => void;
  toggleItem: (id: string) => void;
  updateLabel: (id: string, label: string) => void;
  clearList: () => void;
}

const initialItems: ShoppingItem[] = [
    { id: "1", label: "Lait", checked: false },
    { id: "2", label: "Œufs", checked: false },
    { id: "3", label: "Pain", checked: true },
    { id: "4", label: "Beurre", checked: false },
    { id: "5", label: "Pommes", checked: false },
    { id: "6", label: "Pâtes", checked: true },
    { id: "7", label: "Sauce tomate", checked: false },
    { id: "8", label: "Yaourts", checked: false },
    { id: "9", label: "Jus d'orange", checked: false },
    { id: "10", label: "Café", checked: true },
  ];

export const useShoppingListStore = create<ShoppingListStore>((set) => ({
  items: initialItems,
  setItems: (items) => set({ items }),
  toggleItem: (id) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      ),
    })),
  updateLabel: (id, label) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id ? { ...item, label } : item
      ),
    })),
  clearList: () => set({ items: [] }),
}));