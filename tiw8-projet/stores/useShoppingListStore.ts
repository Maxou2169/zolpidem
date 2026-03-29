import { ShoppingItem, ShoppingListStoreWithYjs } from "@/models/shoppingItem";
import { CommunicationAggregator } from "@/services/graph-interactions/aggregator.service";
import BleCommunicator from "@/services/graph-interactions/ble/ble-communicator";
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

export const useShoppingListStore = create<ShoppingListStoreWithYjs>(
  (set, get) => ({
    items: [],
    _ydoc: null,
    _provider: null,
    _observer: null,
    _updateHandler: null,

    connect: (sessionName: string) => {
      console.log("[Yjs] connect →", sessionName);

      const ydoc = new Y.Doc();
      const yItems = ydoc.getArray<ShoppingItem>("items");

      console.log(
        "[DEBUG] BleAdvertiser module:",
        require("@/modules/ble-advertiser").BleAdvertiser,
      );
      console.log("[DEBUG] Creating BleCommunicator...");
      const bleCommunicator = new BleCommunicator();
      const aggregator = new CommunicationAggregator([bleCommunicator]);

      aggregator.key = sessionName;
      aggregator.sessionIdentifier = sessionName;

      bleCommunicator.onMessage = (bytes: Uint8Array) =>
        aggregator.onRecv(bytes);

      aggregator.callbackOnRecv = (str: string) => {
        const update = new Uint8Array(
          atob(str)
            .split("")
            .map((c) => c.charCodeAt(0)),
        );
        console.log("Yjs: Applying update", update.length, "bytes");
        console.log("Yjs: Current items before update", yItems.toArray());
        console.log("Yjs: Received Update content (base64)", str);
        Y.applyUpdate(ydoc, update, "remote");
      };

      const updateHandler = (update: Uint8Array, origin: any) => {
        console.log("Yjs: Sending update", update.length, "bytes");
        console.log(
          "Yjs: Send Update content (base64)",
          btoa(String.fromCharCode(...update)),
        );
        console.log("origin:", origin);
        if (origin !== "remote") {
          console.log("Yjs: Broadcasting update to peers");
          aggregator.send(btoa(String.fromCharCode(...update)));
        }
      };

      ydoc.on("update", updateHandler);

      let initialized = false;

      const initLocal = () => {
        if (initialized) return;
        initialized = true;
        if (yItems.length === 0) {
          ydoc.transact(() => yItems.push(initialItems));
        }
        set({ items: yItems.toArray() });
      };

      // Initialize local list immediately with baseline data
      initLocal();
      const observer = () => {
        set({ items: yItems.toArray() });
      };
      yItems.observe(observer);

      set({ _ydoc: ydoc, _observer: observer, _updateHandler: updateHandler });
    },

    disconnect: () => {
      const { _ydoc, _observer, _updateHandler } = get();
      if (_ydoc && _observer) {
        const yItems = _ydoc.getArray<ShoppingItem>("items");
        yItems.unobserve(_observer);
      }
      if (_updateHandler) {
        _ydoc?.off("update", _updateHandler);
      }
      _ydoc?.destroy();
      set({ _ydoc: null, _observer: null, _updateHandler: null, items: [] });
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
  }),
);
