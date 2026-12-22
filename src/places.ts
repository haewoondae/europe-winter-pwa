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
const dormHilli3: Place = { city: '로바니에미', title: 'Dorm Hilli3 / Aakenus, Koskikatu 47, Rovaniemi', point: [25.7169, 66.5058] }
const pubUitto: Place = { city: '로바니에미', title: 'Pub Uitto, Korkalonkatu 23, Rovaniemi (오로라 투어 미팅)', point: [25.7319, 66.5014] }
const polarLapland: Place = { city: '로바니에미', title: 'Polar Lapland Office, Rovakatu 19, Rovaniemi', point: [25.7294, 66.503] }
const fco: Place = { city: '로마', title: 'Rome Fiumicino Airport Terminal 3', point: [12.251, 41.795] }
const romeHello: Place = { city: '로마', title: 'The RomeHello', point: [12.4942, 41.9034] }
const cipro: Place = { city: '로마', title: 'Cipro Metro Station (바티칸 투어 미팅)', point: [12.4471862, 41.9076021] }
const hotelGalles: Place = { city: '로마', title: 'Hotel Galles, Viale Castro Pretorio 66 (토스카나 투어 미팅)', point: [12.5059467, 41.9045137] }
const roscioli: Place = { city: '로마', title: 'Roscioli Salumeria con Cucina, Via dei Giubbonari 21, Roma', point: [12.4742602, 41.89422] }
const pincio: Place = { city: '로마', title: 'Terrazza del Pincio, Piazzale Napoleone I, Roma', point: [12.4784418, 41.9111966] }
const trevi: Place = { city: '로마', title: 'Fontana di Trevi, Roma', point: [12.4832848, 41.9009778] }
const pantheon: Place = { city: '로마', title: 'Pantheon, Piazza della Rotonda, Roma', point: [12.4768334, 41.898616] }
const navona: Place = { city: '로마', title: 'Piazza Navona, Roma', point: [12.4731178, 41.8989282] }
const fatamorgana: Place = { city: '로마', title: 'Fatamorgana Chiavari, Via dei Chiavari 37A, Roma', point: [12.4742311, 41.8947225] }
const colosseo: Place = { city: '로마', title: 'Colosseo, Piazza del Colosseo, Roma', point: [12.491903, 41.8909421] }
const piccoloBuco: Place = { city: '로마', title: 'Piccolo Buco, Via del Lavatore 91, Roma', point: [12.4846318, 41.9013051] }
const giolitti: Place = { city: '로마', title: 'Giolitti, Via degli Uffici del Vicario 40, Roma', point: [12.4772481, 41.9010573] }
const mrClood: Place = { city: '로마', title: 'Mr.Clood Bistrot, Via Luciano Manara 13, Roma', point: [12.470718, 41.8878793] }
const firenzeSmn: Place = { city: '피렌체', title: 'Firenze Santa Maria Novella', point: [11.2476522, 43.7753392] }
const lisaHouse: Place = { city: '피렌체', title: '리사하우스 2호점', point: [11.2441, 43.7795] }
const milanoCentrale: Place = { city: '밀라노', title: 'Milano Centrale', point: [9.2060969, 45.4839709] }
const anticoCortile: Place = { city: '밀라노', title: 'B&B Antico Cortile, Viale Monza 26, Milano', point: [9.2179524, 45.4897782] }
const officinaRiso: Place = { city: '밀라노', title: 'Officina del Riso Navigli, Alzaia Naviglio Grande 62, Milano', point: [9.1699795, 45.4509456] }
const milanDuomo: Place = { city: '밀라노', title: 'Duomo di Milano, Piazza del Duomo, Milano', point: [9.1919265, 45.4640976] }
const rinascente: Place = { city: '밀라노', title: 'La Rinascente, Via Santa Radegonda 10, Milano', point: [9.1920968, 45.4650275] }
const santaHusky: Place = { city: '로바니에미', title: "Santa's Husky Rides, Joulumaantie 4, Rovaniemi (산타클로스 마을)", point: [25.8554971, 66.5448687] }
const santaVillage: Place = { city: '로바니에미', title: 'Santa Claus Village, Tähtikuja 1, Rovaniemi', point: [25.8476064, 66.5435112] }
const santasPets: Place = { city: '로바니에미', title: "Santa's Pets, Pukinpolku 12, Rovaniemi (산타클로스 마을)", point: [25.8520391, 66.5434518] }
const salmonPlace: Place = { city: '로바니에미', title: "Santa's Salmon Place, Pukinpolku 5, Rovaniemi (산타클로스 마을)", point: [25.8540734, 66.5432731] }
const mxp: Place = { city: '밀라노', title: 'Milan Malpensa Airport Terminal 1', point: [8.711, 45.631] }
const dianaPark: Place = { city: '헬싱키', title: 'Hostel Diana Park, Uudenmaankatu 9, Helsinki', point: [24.9418501, 60.1649831] }
const ounasvaaraTower: Place = { city: '로바니에미', title: 'Ounasvaara Observation Tower, Rovaniemi', point: [25.7666654, 66.5023032] }
const rokaBistro: Place = { city: '로바니에미', title: 'Ravintola Roka Street Bistro, Ainonkatu 3, 96200 Rovaniemi', point: [25.7253352, 66.5017208] }
const bookLapland: Place = { city: '로바니에미', title: 'Book Lapland, Koskikatu 22, 96200 Rovaniemi', point: [25.7281978, 66.5030514] }
const santasDoner: Place = { city: '로바니에미', title: "Santa's Döner Kebab, Koskikatu 18, 96200 Rovaniemi", point: [25.730086099999998, 66.5028785] }
const stockmann: Place = { city: '헬싱키', title: 'Stockmann Helsinki, Aleksanterinkatu 52, Helsinki', point: [24.942378, 60.1683113] }
const senatintori: Place = { city: '헬싱키', title: 'Senaatintori, Helsinki', point: [24.9522867, 60.1694794] }
const topMeal: Place = { city: '헬싱키', title: '99 TopMeal, Mikonkatu 8, Helsinki', point: [24.9450421, 60.1694263] }
const starbucksStation: Place = { city: '헬싱키', title: 'Starbucks Helsinki Central Station, Elielinaukio 3, Helsinki', point: [24.9410416, 60.1710751] }
const ramsRoasters: Place = { city: '헬싱키', title: 'Rams Roasters, Neitsytpolku 10, Helsinki', point: [24.9491024, 60.1580874] }
const kSupermarketPostitalo: Place = { city: '헬싱키', title: 'K-Supermarket Postitalo, Elielinaukio 2F, Helsinki', point: [24.9381633, 60.1715565] }
const esplanadi: Place = { city: '헬싱키', title: 'Esplanadi, Pohjoisesplanadi, 00130 Helsinki', point: [24.9476095, 60.1674815] }
const uspenski: Place = { city: '헬싱키', title: 'Uspenski Cathedral, Pormestarinrinne 1, 00160 Helsinki', point: [24.9598971, 60.1686023] }

const knownPlaces: Record<string, Place[]> = {
  'flight-out': [icn], 'arrival-hel': [hel], 'flight-rome': [hel, fco],
  'flight-hel': [mxp, hel], 'airport-wait': [hel], 'airport-wait-next': [hel],
  'rome-in': [romeHello], 'vatican-tour': [cipro], 'rome-out': [romeHello],
  'rome-pincio': [pincio], 'rome-trevi': [trevi], 'rome-pantheon': [pantheon], 'rome-navona': [navona],
  'rome-roscioli-dinner': [roscioli], 'rome-fatamorgana': [fatamorgana], 'rome-colosseo': [colosseo],
  'rome-pantheon-inside': [pantheon], 'rome-piccolo-buco': [piccoloBuco], 'rome-giolitti': [giolitti],
  'rome-mrclood': [mrClood],
  'train-florence': [hotelGalles, firenzeSmn],
  'florence-in': [lisaHouse], 'florence-out': [lisaHouse],
  'train-milan': [firenzeSmn, milanoCentrale],
  'milan-in': [anticoCortile], 'milan-out': [anticoCortile], 'milan-officina-riso-lunch': [officinaRiso],
  'milan-duomo-1217': [milanDuomo], 'milan-rinascente-1217': [rinascente], 'milan-luggage-pickup-1217': [anticoCortile],
  'hel-in': [dianaPark], 'hel-out': [dianaPark],
  'hel-esplanadi-1221': [esplanadi], 'hel-senate-square-1221': [senatintori], 'hel-uspenski-1221': [uspenski],
  'train-rov': [hel, rovStation], 'train-hel': [rovStation, station],
  'rov-in-first': [koti], 'rov-out-first': [koti], 'rov-in-second': [koti], 'rov-out-second': [koti],
  'rov-koti-sauna-1218': [koti],
  'aurora-lapland': [pubUitto], 'rov-gap': [dormHilli3],
  'aurora-polar-lapland-1219': [polarLapland], 'rov-husky-1219': [santaHusky],
  'rov-santa-village-1219': [santaVillage], 'rov-santas-pets-1219': [santasPets], 'rov-salmon-1219': [salmonPlace],
  'rov-ounasvaara-1220': [ounasvaaraTower], 'rov-roka-1220': [rokaBistro], 'aurora-book-lapland-1220': [bookLapland],
  'rov-santas-doner-1221': [santasDoner],
  'hel-stockmann-1222': [stockmann], 'hel-senate-market-1222': [senatintori],
  'hel-topmeal-1222': [topMeal], 'hel-starbucks-minicup-1222': [starbucksStation],
  'hel-rams-roasters-1222': [ramsRoasters], 'hel-luggage-pickup-1222': [dianaPark],
  'hel-ksupermarket-1222': [kSupermarketPostitalo], 'hel-hsl-abc-1222': [station, hel],
  'hel-train-airport-1222': [station, hel],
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

export function googlePlaceUrl(item: ScheduleItem) {
  const search = (query: string) => 'https://www.google.com/maps/search/?' + new URLSearchParams({ api: '1', query })
  if (item.mapUrl) {
    const url = new URL(item.mapUrl)
    const destination = url.searchParams.get('destination')
    if (url.hostname === 'www.google.com' && url.pathname.startsWith('/maps/dir') && destination) return search(destination)
    return item.mapUrl
  }
  const [place] = getPlaces(item)
  if (place) return search(place.title)
  if (item.type === 'sight' || item.type === 'meal') return search(`${item.title} ${item.city}`)
  if (/^(rome|florence)-(in|out)$/.test(item.id)) {
    const name = item.title.replace(/ 체크(?:인|아웃)$/, '')
    return search(name === '로마헬로' ? 'The RomeHello Rome' : `${name} ${item.city}`)
  }
}
