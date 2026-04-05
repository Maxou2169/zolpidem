import { AgnosticEncryptedPayload, AgnosticPayloadContent } from "../payload.model";
import { AgnosticPayloadSerializer } from "../payload.serializer";

const KEY = "test-secret-key";
const OTHER_KEY = "wrong-key";

const SAMPLE_CONTENT: AgnosticPayloadContent = {
    sessionIdentifier: "session-abc",
    paylaod: "hello world"
};

// ─────────────────────────────────────────────
// serialize / unserialize
// ─────────────────────────────────────────────
describe("AgnosticPayloadSerializer – serialize / unserialize", () => {
    it("roundtrip preserves TTL and content", () => {
        const content = new Uint8Array([1, 2, 3, 4, 5]);
        const aep: AgnosticEncryptedPayload = { ttl: 10, content };

        const buf = AgnosticPayloadSerializer.serialize(aep);
        const restored = AgnosticPayloadSerializer.unserialize(buf);

        expect(restored.ttl).toBe(10);
        expect(restored.content).toEqual(content);
    });

    it("TTL is stored as a single byte (max 255)", () => {
        const aep: AgnosticEncryptedPayload = { ttl: 300, content: new Uint8Array([0]) };
        const buf = AgnosticPayloadSerializer.serialize(aep);

        // First byte is TTL, capped at 255
        expect(buf[0]).toBe(255);
        expect(buf.byteLength).toBe(2); // 1 TTL + 1 content
    });

    it("produces exactly 1 byte overhead", () => {
        const content = new Uint8Array(50);
        const aep: AgnosticEncryptedPayload = { ttl: 5, content };
        const buf = AgnosticPayloadSerializer.serialize(aep);
        expect(buf.byteLength).toBe(51);
    });
});

// ─────────────────────────────────────────────
// chiffrer / unchiffrer
// ─────────────────────────────────────────────
describe("AgnosticPayloadSerializer – chiffrer / unchiffrer", () => {
    it("roundtrip with correct key returns original content", async () => {
        const encrypted = await AgnosticPayloadSerializer.chiffrer(SAMPLE_CONTENT, KEY);
        const decrypted = await AgnosticPayloadSerializer.unchiffrer(encrypted, KEY);

        expect(decrypted.sessionIdentifier).toBe(SAMPLE_CONTENT.sessionIdentifier);
        expect(decrypted.paylaod).toBe(SAMPLE_CONTENT.paylaod);
    });

    it("two encryptions of the same content produce different ciphertexts (random IV)", async () => {
        const a = await AgnosticPayloadSerializer.chiffrer(SAMPLE_CONTENT, KEY);
        const b = await AgnosticPayloadSerializer.chiffrer(SAMPLE_CONTENT, KEY);
        expect(a).not.toEqual(b);
    });

    it("unchiffrer throws with a wrong key (AES-GCM auth tag failure)", async () => {
        const encrypted = await AgnosticPayloadSerializer.chiffrer(SAMPLE_CONTENT, KEY);
        await expect(AgnosticPayloadSerializer.unchiffrer(encrypted, OTHER_KEY)).rejects.toThrow();
    });

    it("unchiffrer throws on tampered ciphertext", async () => {
        const encrypted = await AgnosticPayloadSerializer.chiffrer(SAMPLE_CONTENT, KEY);
        encrypted[20] ^= 0xFF; // flip bits in ciphertext
        await expect(AgnosticPayloadSerializer.unchiffrer(encrypted, KEY)).rejects.toThrow();
    });
});

// ─────────────────────────────────────────────
// hashEncryptedPayload
// ─────────────────────────────────────────────
describe("AgnosticPayloadSerializer – hashEncryptedPayload", () => {
    it("same AEP always produces the same hash", async () => {
        const content = new Uint8Array([1, 2, 3]);
        const aep: AgnosticEncryptedPayload = { ttl: 5, content };

        const h1 = await AgnosticPayloadSerializer.hashEncryptedPayload(aep);
        const h2 = await AgnosticPayloadSerializer.hashEncryptedPayload(aep);

        expect(h1).toBe(h2);
    });

    it("different TTL produces different hash", async () => {
        const content = new Uint8Array([1, 2, 3]);
        const h1 = await AgnosticPayloadSerializer.hashEncryptedPayload({ ttl: 5, content });
        const h2 = await AgnosticPayloadSerializer.hashEncryptedPayload({ ttl: 6, content });

        expect(h1).not.toBe(h2);
    });

    it("different content produces different hash", async () => {
        const h1 = await AgnosticPayloadSerializer.hashEncryptedPayload({ ttl: 5, content: new Uint8Array([1]) });
        const h2 = await AgnosticPayloadSerializer.hashEncryptedPayload({ ttl: 5, content: new Uint8Array([2]) });

        expect(h1).not.toBe(h2);
    });

    it("hash is a 64-character hex string (SHA-256)", async () => {
        const aep: AgnosticEncryptedPayload = { ttl: 1, content: new Uint8Array([0]) };
        const hash = await AgnosticPayloadSerializer.hashEncryptedPayload(aep);
        expect(hash).toMatch(/^[0-9a-f]{64}$/);
    });
});
