import { ShoppingItem, ShoppingListStore } from "@/models/shoppingItem";
import { WebsocketProvider } from "y-websocket";
import * as Y from "yjs";
import { create } from "zustand";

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

interface ShoppingListStoreWithYjs extends ShoppingListStore {
  connect: (sessionName: string) => void;
  disconnect: () => void;
  _ydoc: Y.Doc | null;
  _provider: WebsocketProvider | null;
}

export const useShoppingListStore = create<ShoppingListStoreWithYjs>((set, get) => ({
  items: [],
  _ydoc: null,
  _provider: null,

  // ─── Yjs ──────────────────────────────────────────────────────────────────

  connect: (sessionName: string) => {
    //get().disconnect();
    console.log("[Yjs] connect →", sessionName);

    const ydoc = new Y.Doc();
    const yItems = ydoc.getArray<ShoppingItem>("items");

    const provider = new WebsocketProvider(
      "ws://10.42.136.234:1234",
      sessionName,
      ydoc,
      { WebSocketPolyfill: WebSocket }
    );
    
    let initialized = false;
    
    const initLocal = () => {
      if (initialized) return;
      initialized = true;
      if (yItems.length === 0) {
        ydoc.transact(() => yItems.push(initialItems));
      }
      set({ items: yItems.toArray() });
    };
    
    provider.on("sync", (isSynced: boolean) => {
      console.log("[Yjs] sync →", isSynced, "| yItems.length =", yItems.length);
      if (isSynced) initLocal(); // 👈 init seulement après sync serveur
    });
    
    // Fallback si le serveur ne répond pas
    setTimeout(initLocal, 2000);

    yItems.observe(() => {
      console.log("[Yjs] observe →", yItems.toArray().length, "items");
      yItems.forEach((item: ShoppingItem) => console.log(" - ", item.checked, item.label));
      set({ items: yItems.toArray() });
    });

    set({ _ydoc: ydoc, _provider: provider });
  },

  disconnect: () => {
    const { _ydoc } = get();
    _ydoc?.destroy();
    set({ _ydoc: null, _provider: null, items: [] });
  },

  // ─── Actions (inchangées dans l'interface, réécrites avec Yjs) ────────────

  setItems: (items) => {
    const yItems = get()._ydoc?.getArray<ShoppingItem>("items");
    if (!yItems) return;
    get()._ydoc!.transact(() => {
      yItems.delete(0, yItems.length);
      yItems.push(items);
    });
  },

  toggleItem: (id) => {
    const { _ydoc } = get();
    if (!_ydoc) return;
    const yItems = _ydoc.getArray<ShoppingItem>("items");
    const index = yItems.toArray().findIndex((i) => i.id === id);
    if (index === -1) return;
    const item = yItems.get(index);
    _ydoc.transact(() => {
      yItems.delete(index, 1);
      yItems.insert(index, [{ ...item, checked: !item.checked }]);
    });
  },

  updateLabel: (id, label) => {
    const { _ydoc } = get();
    if (!_ydoc) return;
    const yItems = _ydoc.getArray<ShoppingItem>("items");
    const index = yItems.toArray().findIndex((i) => i.id === id);
    if (index === -1) return;
    const item = yItems.get(index);
    _ydoc.transact(() => {
      yItems.delete(index, 1);
      yItems.insert(index, [{ ...item, label }]);
    });
  },

  clearList: () => {
    const yItems = get()._ydoc?.getArray<ShoppingItem>("items");
    if (!yItems) return;
    get()._ydoc!.transact(() => yItems.delete(0, yItems.length));
  },
}));
