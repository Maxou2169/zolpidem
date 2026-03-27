
/**
 * This represents a system that should send and receive messages
 */
export interface Communicator {
    onMessage: (bytes: Uint8Array) => void;
    send: (bytes: Uint8Array) => Promise<void>;
}