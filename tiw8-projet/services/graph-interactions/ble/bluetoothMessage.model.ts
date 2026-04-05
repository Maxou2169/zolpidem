export interface BluetoothMessage {
    messageId: number;
    chunkId : number;
    end: boolean;
    content : Uint8Array;
}
