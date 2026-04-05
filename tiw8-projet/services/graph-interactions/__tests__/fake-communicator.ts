import { Communicator } from "../communicator";

/**
 * A fake communicator for testing.
 * - Records all bytes sent to it via `send()`
 * - Exposes `simulateReceive()` to fire `onMessage` as if a packet arrived from the network
 */
export class FakeCommunicator implements Communicator {
    public onMessage: (bytes: Uint8Array) => void = () => {};

    /** All payloads that were sent through this communicator */
    public sentPackets: Uint8Array[] = [];

    async send(bytes: Uint8Array): Promise<void> {
        this.sentPackets.push(bytes);
    }

    /** Simulate receiving a raw packet from the network */
    simulateReceive(bytes: Uint8Array): void {
        this.onMessage(bytes);
    }
}
