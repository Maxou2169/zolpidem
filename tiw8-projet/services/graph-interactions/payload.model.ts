export type AgnosticEncryptedPayload = {
    ttl : number,
    content : Uint8Array
}

export type AgnosticPayloadContent = {
    sessionIdentifier : string,
    paylaod : string
};

export type AgnosticPayload = {
    ttl : number,
    content : AgnosticPayloadContent
}
