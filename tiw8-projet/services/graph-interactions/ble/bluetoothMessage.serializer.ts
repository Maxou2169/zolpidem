import { BluetoothMessage } from "./bluetoothMessage.model";

enum BluetoothMessageSerializationErrors {
    MESSAGE_ID_TOO_HIGH,
    CHUNK_ID_TOO_HIGH,
    CONTENT_TOO_LONG
}

export class BluetoothMessageSerializer {
    static CONTENT_SIZE = 247 - 2 - 4 - 1;
    /**
     * Returns the list of errors for a bluetooth message
     * An empty list means the 
     * @param bm 
     */
    static validate(bm : BluetoothMessage) : BluetoothMessageSerializationErrors[] {
        const errors : BluetoothMessageSerializationErrors[] = [];

        if (bm.chunkId > 2**32) {
            errors.push(BluetoothMessageSerializationErrors.CHUNK_ID_TOO_HIGH);
        }

        if (bm.messageId > 0xFFFF) {
            errors.push(BluetoothMessageSerializationErrors.MESSAGE_ID_TOO_HIGH);
        }

        if (bm.content.length > this.CONTENT_SIZE)
            errors.push(BluetoothMessageSerializationErrors.CONTENT_TOO_LONG);

        return errors;
    }

    /**
     * Serializes a BluetoothMessage into a compact binary buffer.
     *
     * Layout:
     *  Bytes 0-1  : messageId  (uint16, big-endian)
     *  Bytes 2-5  : chunkId    (uint32, big-endian)
     *  Byte  6    : E          (end flag, 0x01 or 0x00)
     *  Bytes 7-n  : payload    (n < 254)
     *
     * @throws if the message fails validation
     */
    static serialize(bm: BluetoothMessage): Uint8Array {
        const errors = this.validate(bm);
        if (errors.length > 0)
            throw new Error(`BluetoothMessage validation failed: ${errors}`);

        const buf = new Uint8Array(7 + bm.content.byteLength);
        const view = new DataView(buf.buffer);

        view.setUint16(0, bm.messageId, false);  // bytes 0-1
        view.setUint32(2, bm.chunkId,   false);  // bytes 2-5
        buf[6] = bm.end ? 0x01 : 0x00;           // byte  6
        buf.set(bm.content, 7);                  // bytes 7..n

        return buf;
    }

    /**
     * Deserializes a binary buffer back into a BluetoothMessage.
     *
     * @throws if the buffer is too short (< 7 bytes)
     */
    static deserialize(buf: Uint8Array): BluetoothMessage {
        if (buf.byteLength < 7)
            throw new Error(`Buffer too short: expected at least 7 bytes, got ${buf.byteLength}`);

        const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);

        return {
            messageId: view.getUint16(0, false),        // bytes 0-1
            chunkId:   view.getUint32(2, false),        // bytes 2-5
            end:       buf[6] === 0x01,                 // byte  6
            content:   buf.slice(7),                    // bytes 7..n
        };
    }
}