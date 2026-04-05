import { CommunicationAggregator } from "../aggregator.service";
import { AgnosticPayloadSerializer } from "../payload.serializer";
import { FakeCommunicator } from "./fake-communicator";

const KEY = "shared-session-key";

/** Build an aggregator wired to the given communicators, with key already set */
function makeAggregator(communicators: FakeCommunicator[]): CommunicationAggregator {
    const agg = new CommunicationAggregator(communicators);
    agg.key = KEY;
    agg.sessionIdentifier = KEY;
    // Wire each communicator's onMessage to the aggregator's onRecv
    for (const c of communicators) {
        c.onMessage = (bytes) => agg.onRecv(bytes);
    }
    return agg;
}

// ─────────────────────────────────────────────
// send()
// ─────────────────────────────────────────────
describe("CommunicationAggregator – send()", () => {
    it("sends a packet to every registered communicator", async () => {
        const c1 = new FakeCommunicator();
        const c2 = new FakeCommunicator();
        const agg = makeAggregator([c1, c2]);

        await agg.send("payload-data");

        expect(c1.sentPackets.length).toBe(1);
        expect(c2.sentPackets.length).toBe(1);
    });

    it("sent packet deserializes to a valid AEP", async () => {
        const c1 = new FakeCommunicator();
        const agg = makeAggregator([c1]);

        await agg.send("hello");

        const aep = AgnosticPayloadSerializer.unserialize(c1.sentPackets[0]);
        expect(aep.ttl).toBeGreaterThan(0);
        expect(aep.content.byteLength).toBeGreaterThan(0);
    });
});

// ─────────────────────────────────────────────
// onRecv() – correct key / callback
// ─────────────────────────────────────────────
describe("CommunicationAggregator – onRecv() callback", () => {
    it("triggers callbackOnRecv with the correct payload when key matches", async () => {
        const c1 = new FakeCommunicator();
        const agg = makeAggregator([c1]);

        const received: string[] = [];
        agg.callbackOnRecv = (s) => received.push(s);

        await agg.send("my-message");

        // Simulate another node receiving and re-injecting the same packet
        const receiver = new FakeCommunicator();
        const agg2 = makeAggregator([receiver]);
        agg2.callbackOnRecv = (s) => received.push(s);

        await agg2.onRecv(c1.sentPackets[0]);

        expect(received).toContain("my-message");
    });

    it("does NOT trigger callback when key is wrong", async () => {
        const c1 = new FakeCommunicator();
        const agg = makeAggregator([c1]);

        await agg.send("secret");

        // Receiver with a different key
        const receiver = new FakeCommunicator();
        const agg2 = new CommunicationAggregator([receiver]);
        agg2.key = "wrong-key";
        agg2.sessionIdentifier = "wrong-key";
        receiver.onMessage = (bytes) => agg2.onRecv(bytes);

        const received: string[] = [];
        agg2.callbackOnRecv = (s) => received.push(s);

        await agg2.onRecv(c1.sentPackets[0]);

        expect(received).toHaveLength(0);
    });
});

// ─────────────────────────────────────────────
// onRecv() – deduplication
// ─────────────────────────────────────────────
describe("CommunicationAggregator – deduplication", () => {
    it("does NOT forward the same packet twice", async () => {
        const upstream = new FakeCommunicator();
        const agg = makeAggregator([upstream]);

        // Build a raw packet externally
        const sender = new FakeCommunicator();
        const origin = makeAggregator([sender]);
        await origin.send("dup-test");
        const rawPacket = sender.sentPackets[0];

        // Receive the same packet twice
        await agg.onRecv(rawPacket);
        await agg.onRecv(rawPacket);

        // Should have only forwarded once
        expect(upstream.sentPackets.length).toBe(1);
    });

    it("triggers callbackOnRecv only once for a duplicate", async () => {
        const c1 = new FakeCommunicator();
        const agg = makeAggregator([c1]);

        const received: string[] = [];
        agg.callbackOnRecv = (s) => received.push(s);

        const sender = new FakeCommunicator();
        const origin = makeAggregator([sender]);
        await origin.send("once-only");
        const rawPacket = sender.sentPackets[0];

        await agg.onRecv(rawPacket);
        await agg.onRecv(rawPacket);

        expect(received).toHaveLength(1);
    });
});

// ─────────────────────────────────────────────
// onRecv() – TTL
// ─────────────────────────────────────────────
describe("CommunicationAggregator – TTL", () => {
    it("decrements TTL when forwarding", async () => {
        const downstream = new FakeCommunicator();
        const agg = makeAggregator([downstream]);

        // Build a packet with TTL=5
        const content = await AgnosticPayloadSerializer.chiffrer(
            { sessionIdentifier: KEY, paylaod: "data" }, KEY
        );
        const rawPacket = AgnosticPayloadSerializer.serialize({ ttl: 5, content });

        await agg.onRecv(rawPacket);

        const forwarded = AgnosticPayloadSerializer.unserialize(downstream.sentPackets[0]);
        expect(forwarded.ttl).toBe(4);
    });

    it("does NOT forward when TTL is 1", async () => {
        const downstream = new FakeCommunicator();
        const agg = makeAggregator([downstream]);

        const content = await AgnosticPayloadSerializer.chiffrer(
            { sessionIdentifier: KEY, paylaod: "data" }, KEY
        );
        const rawPacket = AgnosticPayloadSerializer.serialize({ ttl: 1, content });

        await agg.onRecv(rawPacket);

        expect(downstream.sentPackets.length).toBe(0);
    });
});
