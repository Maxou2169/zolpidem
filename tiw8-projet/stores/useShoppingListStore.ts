import { CollabTechno, ShoppingItem, ShoppingListStoreWithYjs } from "@/models/shoppingItem";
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

const connectWebSocket = (sessionName: string, ydoc: Y.Doc, initLocal: () => void) => {
  const { WebsocketProvider } = require("y-websocket");
  const provider = new WebsocketProvider(
    "wss://zolpidem-ws.coldsurikat.fr",
    sessionName,
    ydoc,
    { WebSocketPolyfill: WebSocket }
  );
  provider.on("sync", (isSynced: boolean) => {
    if (isSynced) initLocal();
  });
  setTimeout(initLocal, 2000);
  return provider;
};

const connectWebRTC = (sessionName: string, ydoc: Y.Doc, initLocal: (hasPeers: boolean) => void) => {
  const { WebrtcProvider } = require("y-webrtc");
  const provider = new WebrtcProvider(sessionName, ydoc, {
    signaling: ["wss://zolpidem-webrtc.coldsurikat.fr"],
    trickle: true,
  });
  provider.on("synced", ({ synced }: { synced: boolean }) => {
    if (synced) initLocal(provider.awareness.getStates().size > 1);
  });
  setTimeout(() => initLocal(provider.awareness.getStates().size > 1), 3000);
  return provider;
};

export const useShoppingListStore = create<ShoppingListStoreWithYjs>((set, get) => ({
  items: [],
  _ydoc: null,
  _provider: null,
  _observer: null,

  connect: (sessionName: string, techno: CollabTechno) => {
    if (get()._ydoc !== null) return;

    console.log(`[Yjs] connect → ${sessionName} (${techno})`);

    const ydoc = new Y.Doc();
    const yItems = ydoc.getArray<ShoppingItem>("items");
    let initialized = false;

    // WebSocket : pas de notion de pairs, on init si liste vide
    const initLocalWS = () => {
      if (initialized) return;
      initialized = true;
      if (yItems.length === 0) {
        ydoc.transact(() => yItems.push(initialItems));
      }
      set({ items: yItems.toArray() });
    };

    // WebRTC : on vérifie si des pairs ont envoyé des données
    const initLocalRTC = (hasPeers: boolean) => {
      if (initialized) return;
      initialized = true;
      setTimeout(() => {
        const isAlone = !hasPeers && provider.awareness.getStates().size <= 1;
        if (yItems.length === 0 && isAlone) {
          ydoc.transact(() => yItems.push(initialItems));
        }
      }, 500);
    };

    const provider = techno === "websocket"
      ? connectWebSocket(sessionName, ydoc, initLocalWS)
      : connectWebRTC(sessionName, ydoc, initLocalRTC);

    const observer = () => set({ items: yItems.toArray() });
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

  addItem: (label) => {
    const { _ydoc } = get();
    if (!_ydoc) return;
    const yItems = _ydoc.getArray<ShoppingItem>("items");
    _ydoc.transact(() => yItems.push([{ id: Date.now().toString(), label, checked: false }]));
  },

  removeItem: (id) => {
    const { _ydoc } = get();
    if (!_ydoc) return;
    const yItems = _ydoc.getArray<ShoppingItem>("items");
    const index = yItems.toArray().findIndex((i) => i.id === id);
    if (index === -1) return;
    _ydoc.transact(() => yItems.delete(index, 1));
  },
}));