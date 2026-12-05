/**
 * Pairs a smartwatch or chest strap that shares heart rate over Bluetooth (the standard Heart Rate
 * service). Works in Chrome or Edge on Android and computers; not on iPhone (no Web Bluetooth).
 * Many watches share heart rate only after "Broadcast heart rate" is turned on in their settings.
 * Steps and sleep are not in the Bluetooth standard: they need the phone's health app
 * (Health Connect), planned with the database.
 */

export const watchSupported = () => typeof navigator !== 'undefined' && 'bluetooth' in navigator

/** Heart rate in bpm from one Heart Rate Measurement value (8 or 16 bits, per its first byte). */
export function readBpm(v: DataView): number {
  return v.getUint8(0) & 1 ? v.getUint16(1, true) : v.getUint8(1)
}

interface Gatt {
  connect(): Promise<Gatt>
  disconnect(): void
  getPrimaryService(s: string): Promise<{
    getCharacteristic(c: string): Promise<EventTarget & { value?: DataView; startNotifications(): Promise<unknown> }>
  }>
}

/** Asks the browser to pick a watch, then calls onBpm on each heart rate. Returns its name and a way to stop. */
export async function pairWatch(onBpm: (bpm: number) => void, onGone: () => void): Promise<{ name: string; stop: () => void }> {
  const bt = (navigator as unknown as { bluetooth: { requestDevice(o: object): Promise<EventTarget & { name?: string; gatt?: Gatt }> } }).bluetooth
  const device = await bt.requestDevice({ filters: [{ services: ['heart_rate'] }] })
  if (!device.gatt) throw new Error('This watch does not share heart rate.')
  const server = await device.gatt.connect()
  const hr = await (await server.getPrimaryService('heart_rate')).getCharacteristic('heart_rate_measurement')
  hr.addEventListener('characteristicvaluechanged', () => hr.value && onBpm(readBpm(hr.value)))
  device.addEventListener('gattserverdisconnected', onGone)
  await hr.startNotifications()
  return { name: device.name || 'Watch', stop: () => server.disconnect() }
}
