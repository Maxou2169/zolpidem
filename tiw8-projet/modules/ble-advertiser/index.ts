import { requireNativeModule, NativeModulesProxy, EventEmitter, Subscription } from 'expo-modules-core';

const moduleName = 'BleAdvertiser';

export const BleAdvertiser = requireNativeModule(moduleName);
const emitter = new EventEmitter(BleAdvertiser ?? NativeModulesProxy.BleAdvertiser);

export function advertise(payload: number[]): Promise<void> {
  return BleAdvertiser.advertise(payload);
}

export function startScanning(): void {
  return BleAdvertiser.startScanning();
}

export function stopScanning(): void {
  return BleAdvertiser.stopScanning();
}

export function addMessageListener(listener: (event: { payload: number[] }) => void): Subscription {
  return emitter.addListener('onBleMessageReceived', listener);
}
