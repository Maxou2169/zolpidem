import { Communicator } from '../communicator';
import { BluetoothMessage } from './bluetoothMessage.model';
import { BluetoothMessageSerializer } from './bluetoothMessage.serializer';
import * as BleAdvertiser from '../../../modules/ble-advertiser';

export class BleCommunicator implements Communicator {
    public onMessage: (bytes: Uint8Array) => void = () => {};
    private messageBuffers: Map<number, Uint8Array[]> = new Map();

    constructor() {
        if (BleAdvertiser) {
            BleAdvertiser.addMessageListener((data: { payload: number[] }) => {
                const buf = new Uint8Array(data.payload);
                this.handleReceivedChunk(buf);
            });
        }
    }

    public async send(bytes: Uint8Array): Promise<void> {
        if (!BleAdvertiser) return;

        const messageId = Math.floor(Math.random() * 0xFFFF);
        const chunkSize = 240; 
        const chunks = Math.ceil(bytes.length / chunkSize);

        for (let chunkId = 0; chunkId < chunks; chunkId++) {
            const start = chunkId * chunkSize;
            const end = Math.min(start + chunkSize, bytes.length);
            const content = bytes.slice(start, end);
            const isEnd = chunkId === chunks - 1;

            const bm: BluetoothMessage = {
                messageId,
                chunkId,
                end: isEnd,
                content
            };

            const serialized = BluetoothMessageSerializer.serialize(bm);
            await BleAdvertiser.advertise(Array.from(serialized));
        }
    }

    private handleReceivedChunk(buf: Uint8Array) {
        try {
            const bm = BluetoothMessageSerializer.deserialize(buf);
            
            if (!this.messageBuffers.has(bm.messageId)) {
                this.messageBuffers.set(bm.messageId, []);
            }

            const chunks = this.messageBuffers.get(bm.messageId)!;
            chunks[bm.chunkId] = bm.content;

            if (bm.end) {
                let missing = false;
                for (let i = 0; i <= bm.chunkId; i++) {
                    if (!chunks[i]) {
                        missing = true;
                        break;
                    }
                }

                if (!missing) {
                    const totalLength = chunks.reduce((acc, c) => acc + c.length, 0);
                    const finalBuffer = new Uint8Array(totalLength);
                    let offset = 0;
                    for (let i = 0; i <= bm.chunkId; i++) {
                        finalBuffer.set(chunks[i], offset);
                        offset += chunks[i].length;
                    }
                    
                    this.messageBuffers.delete(bm.messageId);
                    this.onMessage(finalBuffer);
                }
            }
        } catch (e) {
            console.error("Failed to parse incoming BLE message", e);
        }
    }

    public startScanning() {
        BleAdvertiser?.startScanning();
    }

    public stopScanning() {
        BleAdvertiser?.stopScanning();
    }
}
