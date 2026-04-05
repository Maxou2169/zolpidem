import { WebsocketProvider } from "y-websocket";
import * as Y from "yjs";

export type CollabTechno = "websocket" | "webrtc";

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
    addItem: (label: string) => void;
    removeItem: (id: string) => void;
}

export interface ShoppingListStoreWithYjs extends ShoppingListStore {
    connect: (sessionName: string, techno: CollabTechno) => void;
    disconnect: () => void;
    _ydoc: Y.Doc | null;
    _provider: WebsocketProvider | null;
    _observer: (() => void) | null;
  }