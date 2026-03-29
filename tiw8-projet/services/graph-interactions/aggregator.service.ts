/**
 * This file represents an aggregator of different communication methods.
 * 
 * It may be considered as the source program to handle the behaviour of the node in 
 * the communciation graph.
 * 
 * It should be a singleton in the app.
 */

import { Communicator } from "./communicator";
import { AgnosticEncryptedPayload, AgnosticPayload } from "./payload.model";
import { AgnosticPayloadSerializer } from "./payload.serializer";


export class CommunicationAggregator {
    private static DEFAULT_TTL = 25;

    private senders : Communicator[] = [];

    private seenMessages : Set<string> = new Set();

    public callbackOnRecv = (automergeString : string) => { console.log(automergeString) }  // TODO
    public key = "tochange";
    public sessionIdentifier = this.key;

    constructor(_senders : Communicator[]) {
        this.senders = _senders;
    }

    /**
     * This method is called by the higher tier to send a message to the different system
     * @param automergeString 
     */
    public async send(automergeString : string) {
        // Serialize to an AP
        const ap : AgnosticPayload = {
            ttl : CommunicationAggregator.DEFAULT_TTL,
            content: {
                sessionIdentifier: this.key,
                paylaod: automergeString
            }
        };

        // Serialize to an AEP
        const aep : AgnosticEncryptedPayload = {
            ttl: ap.ttl,
            content: await AgnosticPayloadSerializer.chiffrer(ap.content, this.key)
        }

        // Innondate
        this.innondate(aep);
    }

    /**
     * This function is the callback used by communicators to signify a message has been received
     * @param buf 
     */
    public async onRecv(buf : Uint8Array) {
        // Get the TTL
        const aep : AgnosticEncryptedPayload = AgnosticPayloadSerializer.unserialize(buf);

        // Skip deduplication for dev
        // const payloadHash = await AgnosticPayloadSerializer.hashEncryptedPayload(aep);
        // if (this.seenMessages.has(payloadHash))
        //     return;
        // this.seenMessages.add(payloadHash);

        // If TTL is more than 0 then we must resend
        if (aep.ttl > 1) {
            this.innondate({
                ttl: aep.ttl - 1,
                content : aep.content // could be written with ...aep but less errors this way
            });
        }


        // see if the payload is for us, and if it's the case treat it
        try {
            const uncryptedPayload = await AgnosticPayloadSerializer.unchiffrer(aep.content, this.key);
            
            if (this.sessionIdentifier != uncryptedPayload.sessionIdentifier)
                return

            this.callbackOnRecv(uncryptedPayload.paylaod);
        } catch {
            // Means the key was bad
        }

    }

    /**
     * Simply diffuses a message to all the methods avalable
     * 
     * @param aep 
     */
    private innondate(aep : AgnosticEncryptedPayload) {
        // Serializes
        const serializedMessageToTransmit = AgnosticPayloadSerializer.serialize(aep);
        for (const sender of this.senders) {
            sender.send(serializedMessageToTransmit);
        }
    }
}



