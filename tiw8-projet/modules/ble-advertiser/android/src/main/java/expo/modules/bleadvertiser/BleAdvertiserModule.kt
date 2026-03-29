package expo.modules.bleadvertiser

import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothManager
import android.bluetooth.le.AdvertiseCallback
import android.bluetooth.le.AdvertiseData
import android.bluetooth.le.AdvertiseSettings
import android.bluetooth.le.ScanCallback
import android.bluetooth.le.ScanResult
import android.content.Context
import android.os.ParcelUuid
import android.util.Log
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.UUID

class BleAdvertiserModule : Module() {
  private val serviceUuid = UUID.fromString("0000FEAA-0000-1000-8000-00805F9B34FB") // Example UUID
  private var bluetoothAdapter: BluetoothAdapter? = null

  private val scanCallback = object : ScanCallback() {
    override fun onScanResult(callbackType: Int, result: ScanResult) {
      Log.d("BleAdvertiser", "Scan result from ${result.device.address}")
      val data = result.scanRecord?.getServiceData(ParcelUuid(serviceUuid))
      if (data != null) {
        val payload = data.map { it.toInt() and 0xFF }
        Log.d("BleAdvertiser", "Received BLE data: ${data.size} bytes")
        sendEvent("onBleMessageReceived", mapOf("payload" to payload))
      }
    }
  }

  private val advertiseCallback = object : AdvertiseCallback() {
    override fun onStartSuccess(settingsInEffect: AdvertiseSettings?) {
      Log.d("BleAdvertiser", "Advertising started successfully")
    }
    override fun onStartFailure(errorCode: Int) {
      Log.d("BleAdvertiser", "Advertising failed with error code: $errorCode")
    }
  }

  override fun definition() = ModuleDefinition {
    Name("BleAdvertiser")

    Events("onBleMessageReceived")

    OnCreate {
      val bluetoothManager = appContext.reactContext?.getSystemService(Context.BLUETOOTH_SERVICE) as BluetoothManager?
      bluetoothAdapter = bluetoothManager?.adapter
    }

    Function("startScanning") {
      Log.d("BleAdvertiser", "Starting BLE scan")
      val scanner = bluetoothAdapter?.bluetoothLeScanner
      scanner?.startScan(scanCallback)
    }

    Function("stopScanning") {
      val scanner = bluetoothAdapter?.bluetoothLeScanner
      scanner?.stopScan(scanCallback)
    }

    AsyncFunction("advertise") { payload: List<Int> ->
      Log.d("BleAdvertiser", "Advertising ${payload.size} bytes")
      val advertiser = bluetoothAdapter?.bluetoothLeAdvertiser
      val bytes = payload.map { it.toByte() }.toByteArray()

      // For BLE 5.0 extended advertisements to fit up to 254 bytes, 
      // you need to use SetAndAdvertiseData / Extended parameters.
      // This is the simplest primitive assuming supported hardware.
      
      val settings = AdvertiseSettings.Builder()
        .setAdvertiseMode(AdvertiseSettings.ADVERTISE_MODE_LOW_LATENCY)
        .setTxPowerLevel(AdvertiseSettings.ADVERTISE_TX_POWER_HIGH)
        .setConnectable(false)
        .build()

      val data = AdvertiseData.Builder()
        .addServiceUuid(ParcelUuid(serviceUuid))
        .addServiceData(ParcelUuid(serviceUuid), bytes)
        .build()

      advertiser?.startAdvertising(settings, data, advertiseCallback)
      
      // Stop advertising after a brief moment to just burst the packet
      Thread.sleep(1000) 
      advertiser?.stopAdvertising(advertiseCallback)
    }
  }
}
