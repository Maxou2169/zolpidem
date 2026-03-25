import ExpoModulesCore
import CoreBluetooth

public class BleAdvertiserModule: Module, CBPeripheralManagerDelegate, CBCentralManagerDelegate {
  private var peripheralManager: CBPeripheralManager?
  private var centralManager: CBCentralManager?
  let serviceUuid = CBUUID(string: "0000FEAA-0000-1000-8000-00805F9B34FB")

  public func definition() -> ModuleDefinition {
    Name("BleAdvertiser")

    Events("onBleMessageReceived")

    OnCreate {
      peripheralManager = CBPeripheralManager(delegate: self, queue: nil)
      centralManager = CBCentralManager(delegate: self, queue: nil)
    }

    Function("startScanning") {
      centralManager?.scanForPeripherals(withServices: [serviceUuid], options: [CBCentralManagerScanOptionAllowDuplicatesKey: true])
    }

    Function("stopScanning") {
      centralManager?.stopScan()
    }

    AsyncFunction("advertise") { (payload: [Int], promise: Promise) in
      let bytes = payload.map { UInt8(bitPattern: Int8(truncatingIfNeeded: $0)) }
      let data = Data(bytes)
      
      let advertisementData: [String: Any] = [
        CBAdvertisementDataServiceUUIDsKey: [serviceUuid],
        CBAdvertisementDataLocalNameKey: data 
      ]
      
      peripheralManager?.startAdvertising(advertisementData)
      
      DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) {
        self.peripheralManager?.stopAdvertising()
        promise.resolve()
      }
    }
  }

  public func centralManager(_ central: CBCentralManager, didDiscover peripheral: CBPeripheral, advertisementData: [String : Any], rssi RSSI: NSNumber) {
    if let data = advertisementData[CBAdvertisementDataLocalNameKey] as? Data {
      let payload = [UInt8](data).map { Int($0) }
      sendEvent("onBleMessageReceived", [
        "payload": payload
      ])
    }
  }

  public func peripheralManagerDidUpdateState(_ peripheral: CBPeripheralManager) {}
  public func centralManagerDidUpdateState(_ central: CBCentralManager) {}
}
