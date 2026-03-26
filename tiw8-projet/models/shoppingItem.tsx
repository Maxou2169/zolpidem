export interface ShoppingItem {
    id: string;
    label: string;
    checked: boolean;
}
  
export interface ShoppingListStore {
    items: ShoppingItem[];
    setItems: (items: ShoppingItem[]) => void;
    toggleItem: (id: string) => void;
    updateLabel: (id: string, label: string) => void;
    clearList: () => void;
}