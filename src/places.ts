import type { ScheduleItem } from './trip'
import cities from './map-cities.json'

export const mapCities = cities
export type MapCity = typeof cities[number]
export type Point = [number, number]
type Place = { city: string, title: string, point: Point }

const icn: Place = { city: '인천', title: 'Incheon International Airport Terminal 1', point: [126.451, 37.448] }
const hel: Place = { city: '헬싱키', title: 'Helsinki Airport', point: [24.969, 60.317] }
const station: Place = { city: '헬싱키', title: 'Helsinki Central Railway Station', point: [24.941, 60.171] }
const rovStation: Place = { city: '로바니에미', title: 'Rovaniemi Railway Station', point: [25.697, 66.497] }
const koti: Place = { city: '로바니에미', title: 'Hostel Café Koti', point: [25.732, 66.500] }
const fco: Place = { city: '로마', title: 'Rome Fiumicino Airport Terminal 3', point: [12.251, 41.795] }
const mxp: Place = { city: '밀라노', title: 'Milan Malpensa Airport Terminal 1', point: [8.711, 45.631] }

const knownPlaces: Record<string, Place[]> = {
  'flight-out': [icn], 'arrival-hel': [hel], 'flight-rome': [hel, fco],
  'flight-hel': [mxp, hel], 'airport-wait': [hel], 'airport-wait-next': [hel],
  'train-rov': [hel, rovStation], 'train-hel': [rovStation, station],
  'rov-in-first': [koti], 'rov-out-first': [koti], 'rov-in-second': [koti], 'rov-out-second': [koti],
  'flight-home': [hel], 'arrival-icn': [icn],
}

export function getPlaces(item: ScheduleItem): Place[] {
  if (item.lat !== undefined && item.lng !== undefined) {
    const { lat, lng } = item
    const city = mapCities.find(({ bbox: [west, south, east, north] }) => lng >= west && lng <= east && lat >= south && lat <= north)
    return [{ city: city?.name ?? '', title: `${lat},${lng}`, point: [lng, lat] }]
  }
  return knownPlaces[item.id] ?? []
}

export function directionsUrl(item: ScheduleItem) {
  if (item.mapUrl) return item.mapUrl
  const [place] = getPlaces(item)
  if (place) return 'https://www.google.com/maps/dir/?' + new URLSearchParams({ api: '1', destination: place.title })
}
