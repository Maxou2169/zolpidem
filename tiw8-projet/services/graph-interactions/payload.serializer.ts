import { AgnosticEncryptedPayload, AgnosticPayloadContent } from "./payload.model";

export class AgnosticPayloadSerializer {
    static serialize(aep : AgnosticEncryptedPayload) : Uint8Array {
        // Format: TTL (1 byte) + content
        const result = new Uint8Array(1 + aep.content.byteLength);
        result[0] = Math.min(aep.ttl, 255);
        result.set(aep.content, 1);
        
        return result;
    }

    static unserialize(buf : Uint8Array) : AgnosticEncryptedPayload {
        const ttl = buf[0];
        const content = buf.slice(1);
        
        return {
            ttl: ttl,
            content: content
        };
    }

    static async chiffrer(payloadContent : AgnosticPayloadContent, key : string) : Promise<Uint8Array> {
        // For dev, skip encryption
        const sessionIdBytes = new TextEncoder().encode(payloadContent.sessionIdentifier);
        const payloadBytes = new TextEncoder().encode(payloadContent.paylaod);
        
        const plaintext = new Uint8Array(1 + sessionIdBytes.length + payloadBytes.length);
        plaintext[0] = sessionIdBytes.length;
        plaintext.set(sessionIdBytes, 1);
        plaintext.set(payloadBytes, 1 + sessionIdBytes.length);
        
        return plaintext;
    }

    /**
     * 
     * @param encryptedPayloadContent 
     * @param key 
     * @throws An OperationError if the 
     * @returns 
     */
    static async unchiffrer(encryptedPayloadContent: Uint8Array, key: string): Promise<AgnosticPayloadContent> {
        // For dev, no decryption
        const sessionIdLength = encryptedPayloadContent[0];
        const sessionIdBytes = encryptedPayloadContent.slice(1, 1 + sessionIdLength);
        const payloadBytes = encryptedPayloadContent.slice(1 + sessionIdLength);
        const sessionIdentifier = new TextDecoder().decode(sessionIdBytes);
        const paylaod = new TextDecoder().decode(payloadBytes);
        return { sessionIdentifier, paylaod };
    }

    static async hashEncryptedPayload(aep : AgnosticEncryptedPayload) : Promise<string> {
        // Serialize the AEP to bytes
        const serialized = this.serialize(aep);
        
        // Hash with SHA-256
        const hashBuffer = await crypto.subtle.digest("SHA-256", serialized as BufferSource);
        
        // Convert to hex string
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }
    
}