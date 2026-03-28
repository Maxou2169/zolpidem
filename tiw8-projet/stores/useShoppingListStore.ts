import { ShoppingItem, ShoppingListStoreWithYjs } from "@/models/shoppingItem";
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

export const useShoppingListStore = create<ShoppingListStoreWithYjs>((set, get) => ({
  items: [],
  _ydoc: null,
  _provider: null,
  _observer: null,

  connect: (sessionName: string) => {
    if (get()._ydoc !== null) return;

    const ydoc = new Y.Doc();
    const yItems = ydoc.getArray<ShoppingItem>("items");

    let initialized = false;

    const initLocal = () => {
      if (initialized) return;
      initialized = true;

      setTimeout(() => {
        // N'initialise que si seul (1 = soi-même) et liste vide
        const isAlone = provider.awareness.getStates().size <= 1;
        if (yItems.length === 0 && isAlone) {
          ydoc.transact(() => yItems.push(initialItems));
        }
      }, 500);
    };

    const { WebrtcProvider } = require("y-webrtc");
    const provider = new WebrtcProvider(sessionName, ydoc, {
      signaling: ["ws://192.168.1.111:4444"],
      trickle: true,
    });

    // Déclenché quand Yjs a fini d'échanger son état avec les pairs
    provider.on("synced", ({ synced }: { synced: boolean }) => {
      console.log("[WebRTC] synced →", synced, "| items →", yItems.length, "| peers →", provider.awareness.getStates().size);
      if (synced) initLocal();
    });

    setTimeout(initLocal, 3000);

    const observer = () => set({ items: yItems.toArray() });
    // Observe les changements sur la liste Yjs pour mettre à jour le store
    yItems.observe(observer);

    set({ _ydoc: ydoc, _provider: provider, _observer: observer });
  },

  disconnect: () => {
    const { _ydoc, _provider, _observer } = get();
    if (_ydoc && _observer) {
      _ydoc.getArray<ShoppingItem>("items").unobserve(_observer);
    }
    _provider?.destroy();
    _ydoc?.destroy();
    set({ _ydoc: null, _provider: null, _observer: null, items: [] });
  },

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

  addItem: (label: string) => {
    const { _ydoc } = get();
    if (!_ydoc) return;
    const yItems = _ydoc.getArray<ShoppingItem>("items");
    const newItem: ShoppingItem = {
      id: Date.now().toString(),
      label,
      checked: false,
    };
    _ydoc.transact(() => yItems.push([newItem]));
  },
  
  removeItem: (id: string) => {
    const { _ydoc } = get();
    if (!_ydoc) return;
    const yItems = _ydoc.getArray<ShoppingItem>("items");
    const index = yItems.toArray().findIndex((i) => i.id === id);
    if (index === -1) return;
    _ydoc.transact(() => yItems.delete(index, 1));
  },

}));