import { WebsocketProvider } from "y-websocket";
import * as Y from "yjs";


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

export interface ShoppingListStoreWithYjs extends ShoppingListStore {
    connect: (sessionName: string) => void;
    disconnect: () => void;
    _ydoc: Y.Doc | null;
    _observer: (() => void) | null;
    _updateHandler: ((update: Uint8Array, origin: any) => void) | null;
  }