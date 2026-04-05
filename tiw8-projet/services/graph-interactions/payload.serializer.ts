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
        // Serialize: sessionId length (1 byte) + sessionId + payload
        const sessionIdBytes = new TextEncoder().encode(payloadContent.sessionIdentifier);
        const payloadBytes = new TextEncoder().encode(payloadContent.paylaod);
        
        const plaintext = new Uint8Array(1 + sessionIdBytes.length + payloadBytes.length);
        plaintext[0] = sessionIdBytes.length;
        plaintext.set(sessionIdBytes, 1);
        plaintext.set(payloadBytes, 1 + sessionIdBytes.length);
        
        // Derive key and IV from provided key
        const keyMaterial = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "PBKDF2" }, false, ["deriveBits"]);
        const derivedKey = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: new Uint8Array(16), iterations: 100000, hash: "SHA-256" }, keyMaterial, 256);
        const importedKey = await crypto.subtle.importKey("raw", derivedKey, { name: "AES-GCM" }, false, ["encrypt"]);
        
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, importedKey, plaintext);
        
        // Return: IV (12 bytes) + ciphertext
        const result = new Uint8Array(12 + encrypted.byteLength);
        result.set(iv);
        result.set(new Uint8Array(encrypted), 12);
        
        return result;
    }

    /**
     * 
     * @param encryptedPayloadContent 
     * @param key 
     * @throws An OperationError if the 
     * @returns 
     */
    static async unchiffrer(encryptedPayloadContent : Uint8Array, key : string) : Promise<AgnosticPayloadContent> {
        const iv = encryptedPayloadContent.slice(0, 12);
        const ciphertext = encryptedPayloadContent.slice(12);
        
        const keyMaterial = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "PBKDF2" }, false, ["deriveBits"]);
        const derivedKey = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: new Uint8Array(16), iterations: 100000, hash: "SHA-256" }, keyMaterial, 256);
        const importedKey = await crypto.subtle.importKey("raw", derivedKey, { name: "AES-GCM" }, false, ["decrypt"]);
        
        const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv: iv }, importedKey, ciphertext);
        
        const decryptedBytes = new Uint8Array(decrypted);
        const sessionIdLength = decryptedBytes[0];
        const sessionId = new TextDecoder().decode(decryptedBytes.slice(1, 1 + sessionIdLength));
        const payload = new TextDecoder().decode(decryptedBytes.slice(1 + sessionIdLength));
        
        return {
            sessionIdentifier: sessionId,
            paylaod: payload
        };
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