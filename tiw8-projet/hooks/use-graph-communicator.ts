import { useEffect, useCallback } from 'react';
import { CommunicationAggregator } from '../services/graph-interactions/aggregator.service';
import { BleCommunicator } from '../services/graph-interactions/ble/ble-communicator';

// Initialize instances globally so they persist and run in the background for the app's lifetime
const bleCommunicator = new BleCommunicator();
const globalAggregator = new CommunicationAggregator([bleCommunicator]);

// Link the BLE incoming messages up to the Aggregator Service for validation/decryption
bleCommunicator.onMessage = globalAggregator.onRecv;

// Start listening to BLE Broadcasts globally as soon as the app starts parsing this module
bleCommunicator.startScanning();

export function useGraphCommunicator(key: string, onMessageReceived: (message: string) => void) {
    useEffect(() => {
        // Update the keys and callbacks when the hook mounts/updates with new props
        globalAggregator.key = key;
        globalAggregator.sessionIdentifier = key;
        globalAggregator.callbackOnRecv = onMessageReceived;

        return () => {
            // We intentionally do NOT stop scanning here to let it run in the background.
            // Just clear the specific component callback to prevent memory leaks/calling unmounted components.
            globalAggregator.callbackOnRecv = (msg) => { console.log("Message received in background:", msg); };
        };
    }, [key, onMessageReceived]);

    const send = useCallback(async (message: string) => {
        await globalAggregator.send(message);
    }, []);

    return { send };
}
