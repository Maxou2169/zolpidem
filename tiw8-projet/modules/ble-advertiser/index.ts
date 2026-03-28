import { EventEmitter, NativeModulesProxy, requireNativeModule, Subscription } from 'expo-modules-core';

const moduleName = 'BleAdvertiser';

let BleAdvertiserModule: any = null;
let emitter: EventEmitter | null = null;

try {
  BleAdvertiserModule = requireNativeModule(moduleName);
  emitter = new EventEmitter(BleAdvertiserModule ?? NativeModulesProxy.BleAdvertiser);
} catch (e) {
  console.warn('[BleAdvertiser] Native module not available:', e);
}

export const BleAdvertiser = BleAdvertiserModule;

export function advertise(payload: number[]): Promise<void> {
  if (!BleAdvertiserModule) return Promise.resolve();
  return BleAdvertiserModule.advertise(payload);
}

export function startScanning(): void {
  BleAdvertiserModule?.startScanning();
}

export function stopScanning(): void {
  BleAdvertiserModule?.stopScanning();
}

export function addMessageListener(
  listener: (event: { payload: number[] }) => void
): Subscription {
  if (!emitter) return { remove: () => {} } as unknown as Subscription;
  return emitter.addListener('onBleMessageReceived', listener);
}