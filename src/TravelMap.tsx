import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { addProtocol, LngLatBounds, Map as MapLibreMap, Marker, NavigationControl, setWorkerUrl, type StyleSpecification } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { FileSource, PMTiles, Protocol } from 'pmtiles'
import { cachedMap, mapArchive, saveMap } from './map-storage'
import { getPlaces, mapCities, type MapCity, type Point } from './places'
import { wishCategories, wishCategoryMap, wishList, wishMapsUrl, type RomeWish, type WishCategory } from './rome-wishlist'
import type { ScheduleItem } from './trip'
import 'maplibre-gl/dist/maplibre-gl.css'
import styles from './Forms.module.css'
import mapStyles from './TravelMap.module.css'

const protocol = new Protocol()
setWorkerUrl(new URL(workerUrl, document.baseURI).href)
addProtocol('pmtiles', protocol.tile)

type Location = { item: ScheduleItem, title: string, point: Point }
const selectItem = (item: ScheduleItem) => `/?day=${item.day}&item=${encodeURIComponent(item.id)}`
const allCategories = wishCategories.map(({ id }) => id)
const noWishes: RomeWish[] = []

export default function TravelMap({ items, cityNames, day, online }: {
  items: ScheduleItem[], cityNames: string, day: number, online: boolean,
}) {
  const dayCities = mapCities.filter((city) => cityNames.includes(city.name))
  const [selected, setSelected] = useState(dayCities[0]?.id ?? 'helsinki')
  const [saved, setSaved] = useState<Record<string, boolean>>({})
  const [storageReady, setStorageReady] = useState(false)
  const [progress, setProgress] = useState<{ received: number, total: number }>()
  const [downloadError, setDownloadError] = useState(false)
  const [wishPinsOn, setWishPinsOn] = useState(true)
  const [wishCats, setWishCats] = useState<WishCategory[]>(allCategories)
  const [activeWishId, setActiveWishId] = useState<string>()
  const [wishFocus, setWishFocus] = useState<{ id: string, seq: number }>()
  const city = mapCities.find(({ id }) => id === selected) ?? mapCities[0]
  const locations = useMemo(() => items.flatMap((item) => getPlaces(item)
    .filter((place) => place.city.includes(city.name))
    .map(({ title, point }) => ({ item, title, point }))), [city.name, items])
  const isRome = city.id === 'rome'
  const shownWishes = useMemo(() => isRome && wishPinsOn
    ? wishList.filter(({ category }) => wishCats.includes(category))
    : noWishes, [isRome, wishPinsOn, wishCats])
  const allCatsOn = wishCats.length === allCategories.length
  const mapReady = storageReady && (online || Boolean(saved[city.id]))
  const activeWish = shownWishes.find(({ id }) => id === activeWishId)

  useEffect(() => {
    let mounted = true
    Promise.all(mapCities.map(async ({ id }) => [id, Boolean(await cachedMap(id))] as const)).then((entries) => {
      if (mounted) setSaved((current) => ({ ...Object.fromEntries(entries), ...current }))
    }).catch(() => {
      if (mounted) setDownloadError(true)
    }).finally(() => {
      if (mounted) setStorageReady(true)
    })
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    if (activeWishId && !shownWishes.some(({ id }) => id === activeWishId)) setActiveWishId(undefined)
  }, [activeWishId, shownWishes])

  async function download() {
    setDownloadError(false)
    setProgress({ received: 0, total: 0 })
    try {
      await saveMap(city.id, (received, total) => setProgress({ received, total }))
      setSaved((current) => ({ ...current, [city.id]: true }))
    } catch (error) {
      console.error('오프라인 지도 다운로드 실패', error instanceof Error ? error.name : 'UnknownError')
      setDownloadError(true)
    } finally {
      setProgress(undefined)
    }
  }

  function showWish(id: string) {
    setActiveWishId(id)
    setWishFocus((current) => ({ id, seq: (current?.seq ?? 0) + 1 }))
  }

  return <section className={styles.stack}>
    <div className={styles.between}>
      <h2 className={styles.title}>지도</h2>
      <Link className={styles.secondary} to={`/?day=${day}`}>Day {day} 일정</Link>
    </div>
    <div className={styles.card}>
      <label className={styles.field}>지도 도시<select value={city.id} disabled={Boolean(progress)}
        onChange={(event) => { setSelected(event.currentTarget.value); setDownloadError(false) }}>
        {mapCities.map(({ id, name }) => <option key={id} value={id}>{name}{saved[id] ? ' · 저장됨' : ''}</option>)}
      </select></label>
      <div className={styles.between}>
        <span className={styles.muted} role="status">{saved[city.id] ? '오프라인 지도 저장됨'
          : !storageReady ? '저장한 지도 확인 중' : '오프라인 지도 미저장'}</span>
        {!saved[city.id] && <button type="button" className={styles.button}
          disabled={!online || !storageReady || Boolean(progress)} onClick={() => void download()}>오프라인 지도 받기</button>}
      </div>
      {progress && <div className={styles.stack}>
        <progress aria-label="지도 다운로드 진행률" max={progress.total || undefined} value={progress.total ? progress.received : undefined} />
        <p className={styles.muted}>{progress.total
          ? `${Math.min(100, Math.floor(progress.received * 100 / progress.total))}% 받는 중`
          : `${(progress.received / 1048576).toFixed(1)} MB 받는 중`}</p>
      </div>}
      {downloadError && <p className={styles.error} role="alert">지도 파일이나 기기의 저장 공간을 확인해 주세요.</p>}
    </div>
    {isRome && mapReady && <div className={styles.card}>
      <div className={styles.between}>
        <div>
          <h3 className={styles.subtitle}>로마 할 것 핀</h3>
          <p className={styles.muted}>3일 체크리스트 {wishList.length}곳 · 핀이나 목록을 누르면 장소 카드가 열려요</p>
        </div>
        <button type="button" className={wishPinsOn ? styles.button : styles.secondary} aria-pressed={wishPinsOn}
          onClick={() => setWishPinsOn((on) => !on)}>{wishPinsOn ? '핀 끄기' : '핀 켜기'}</button>
      </div>
      {wishPinsOn && <div className={styles.chips} role="group" aria-label="로마 할 것 분류">
        <button type="button" className={`${styles.chip} ${allCatsOn ? styles.chipOn : ''}`} aria-pressed={allCatsOn}
          onClick={() => setWishCats(allCatsOn ? [] : allCategories)}>전체</button>
        {wishCategories.map(({ id, label, color }) => {
          const on = wishCats.includes(id)
          return <button type="button" key={id} className={`${styles.chip} ${on ? styles.chipOn : ''}`} aria-pressed={on}
            onClick={() => setWishCats((current) => on ? current.filter((each) => each !== id) : [...current, id])}>
            <span className={mapStyles.chipDot} style={{ background: on ? '#fff' : color }} />{label}
          </button>
        })}
      </div>}
    </div>}
    {mapReady
      ? <Basemap key={`${city.id}-${Boolean(saved[city.id])}`} city={city} locations={locations} saved={Boolean(saved[city.id])}
        wishes={isRome ? wishList : noWishes} shownWishes={shownWishes} activeWish={activeWish} focus={wishFocus}
        onSelectWish={setActiveWishId} onCloseWish={() => setActiveWishId(undefined)} />
      : <p className={styles.muted}>{storageReady ? '온라인에서 이 도시의 지도를 먼저 받아 주세요.' : '지도 저장 상태를 확인하는 중이에요.'}</p>}
    {isRome && mapReady && <section className={styles.card} aria-label="로마 할 것 목록">
      <div className={styles.between}>
        <h3 className={styles.subtitle}>로마 할 것</h3>
        <span className={styles.muted}>{shownWishes.length}곳</span>
      </div>
      {shownWishes.length === 0
        ? <p className={styles.muted}>{wishPinsOn ? '켜 둔 분류가 없어요. 위에서 분류를 골라 주세요.' : `핀을 켜면 로마 할 것 ${wishList.length}곳이 지도에 표시돼요.`}</p>
        : wishCategories.filter(({ id }) => shownWishes.some((wish) => wish.category === id))
          .map(({ id, label, color }) => <div className={mapStyles.wishGroup} key={id}>
            <p className={mapStyles.wishGroupTitle}><span className={mapStyles.chipDot} style={{ background: color }} />{label}</p>
            <ul className={styles.list}>
              {shownWishes.filter((wish) => wish.category === id).map((wish) => <li className={styles.listRow} key={wish.id}>
                <button type="button" className={mapStyles.wishRow} onClick={() => showWish(wish.id)}>
                  <strong>{wish.name}</strong> <span className={mapStyles.wishRowNote}>{wish.note}</span>
                </button>
                <a className={styles.secondary} href={wishMapsUrl(wish)} target="_blank" rel="noopener noreferrer">지도</a>
              </li>)}
            </ul>
          </div>)}
    </section>}
    <section className={styles.card} aria-label="지도에 표시된 일정">
      <h3 className={styles.subtitle}>선택한 날의 장소</h3>
      {locations.length === 0 ? <p className={styles.muted}>이 도시에서 위치가 확인된 일정이 없어요.</p> : <ul className={styles.list}>
        {locations.map(({ item, title }, index) => <li className={styles.listRow} key={`${item.id}-${index}`}>
          <div><strong>{item.title}</strong><p className={styles.muted}>{title}</p></div>
          <Link className={styles.secondary} to={selectItem(item)}>일정 보기</Link>
        </li>)}
      </ul>}
      {locations.length > 1 && <p className={styles.muted}>지도 선은 일정 순서대로 장소를 이어요.</p>}
    </section>
  </section>
}

function Basemap({ city, locations, saved, wishes, shownWishes, activeWish, focus, onSelectWish, onCloseWish }: {
  city: MapCity, locations: Location[], saved: boolean, wishes: RomeWish[], shownWishes: RomeWish[],
  activeWish?: RomeWish, focus?: { id: string, seq: number },
  onSelectWish: (id: string) => void, onCloseWish: () => void,
}) {
  const container = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const [failed, setFailed] = useState(false)
  const [rendered, setRendered] = useState<{ tiles: number, labels: number }>()
  const mapRef = useRef<MapLibreMap | null>(null)
  const wishMarkers = useRef(new Map<string, Marker>())
  const wishesRef = useRef(wishes)
  const shownRef = useRef(shownWishes)
  const activeIdRef = useRef<string | undefined>(undefined)
  const onSelectRef = useRef(onSelectWish)
  wishesRef.current = wishes
  shownRef.current = shownWishes
  activeIdRef.current = activeWish?.id
  onSelectRef.current = onSelectWish

  function applyWishState() {
    const shown = new Set(shownRef.current.map(({ id }) => id))
    for (const [id, marker] of wishMarkers.current) {
      const element = marker.getElement()
      element.style.display = shown.has(id) ? '' : 'none'
      element.classList.toggle(mapStyles.wishPinActive, id === activeIdRef.current)
    }
  }

  useEffect(() => {
    applyWishState()
  }, [shownWishes, activeWish])

  useEffect(() => {
    if (!focus) return
    const map = mapRef.current
    const wish = wishes.find(({ id }) => id === focus.id)
    if (!map || !wish) return
    map.easeTo({ center: wish.point, zoom: Math.max(map.getZoom(), 14), offset: [0, 48], duration: 500 })
  }, [focus, wishes])

  useEffect(() => {
    if (!container.current) return
    let cancelled = false
    let map: MapLibreMap | undefined
    const url = mapArchive(city.id)
    async function render() {
      if (!container.current) return
      if (saved) {
        const response = await cachedMap(city.id)
        if (!response) throw new Error('MissingOfflineMap')
        const blob = await response.blob()
        if (cancelled) return
        // Slice the cached file locally to avoid reading the full response for each tile.
        const file = new FileSource(new File([blob], `${city.id}.pmtiles`, { type: blob.type }))
        protocol.add(new PMTiles({ getKey: () => url, getBytes: file.getBytes.bind(file) }))
      } else {
        const range = await fetch(url, { headers: { Range: 'bytes=0-7' } })
        if (range.status !== 206) {
          await range.body?.cancel()
          if (cancelled) return
          throw new Error('RangeNotSupported')
        }
        await range.body?.cancel()
      }
      if (cancelled) return
      const points = [...new Map(locations.map((location) => [location.point.join(','), location])).values()]
      const style = mapStyle(url, locations.map(({ point }) => point))
      map = new MapLibreMap({
        container: container.current, style, center: points.length === 1 ? points[0].point : city.center as Point,
        zoom: city.zoom, minZoom: 9, maxZoom: 16, dragRotate: false,
        touchPitch: false,
        attributionControl: { compact: true },
      })
      mapRef.current = map
      map.addControl(new NavigationControl({ showCompass: false }), 'top-right')
      for (const { point, title, item } of points) {
        const pin = document.createElement('button')
        pin.className = mapStyles.pin
        pin.type = 'button'
        pin.setAttribute('aria-label', `${title} 일정 보기`)
        pin.addEventListener('click', () => navigate(selectItem(item)))
        new Marker({ element: pin }).setLngLat(point).addTo(map)
      }
      for (const wish of wishesRef.current) {
        const pin = document.createElement('button')
        pin.className = mapStyles.wishPin
        pin.type = 'button'
        pin.style.setProperty('--wish', wishCategoryMap[wish.category].color)
        pin.setAttribute('aria-label', `${wish.name} 장소 카드 열기`)
        pin.title = `${wish.name} · ${wish.note}`
        pin.addEventListener('click', (event) => {
          event.stopPropagation()
          onSelectRef.current(wish.id)
        })
        wishMarkers.current.set(wish.id, new Marker({ element: pin }).setLngLat(wish.point).addTo(map))
      }
      applyWishState()
      // 할 것 핀이 켜져 있으면 로마 시내 핀들이 한눈에 들어오도록 그 범위에 맞춘다.
      const fitPoints = shownRef.current.length
        ? shownRef.current.map(({ point }) => point)
        : points.map(({ point }) => point)
      if (fitPoints.length === 1) {
        map.jumpTo({ center: fitPoints[0], zoom: city.zoom })
      } else if (fitPoints.length >= 2) {
        const bounds = new LngLatBounds(fitPoints[0], fitPoints[0])
        for (const point of fitPoints) bounds.extend(point)
        map.fitBounds(bounds, { padding: 44, maxZoom: shownRef.current.length ? 14 : city.zoom, animate: false })
      }
      map.on('error', ({ error }) => console.warn('지도 리소스를 불러오는 중 오류가 발생했어요.', error.message))
      const detectVisibleMap = () => {
        if (!map || cancelled || !map.isStyleLoaded()) return
        const tiles = map.queryRenderedFeatures({ layers: ['water', 'roads', 'landcover'] }).length
        const labels = map.queryRenderedFeatures({ layers: ['places', 'road-labels'] }).length
        if (tiles > 0 && labels > 0) {
          setRendered({ tiles, labels })
          map.off('render', detectVisibleMap)
        }
      }
      map.on('render', detectVisibleMap)
    }
    void render().catch((error) => {
      if (cancelled) return
      console.warn('지도 초기화 실패', error instanceof Error ? error.message : 'UnknownError')
      setFailed(true)
    })
    return () => {
      cancelled = true
      wishMarkers.current.clear()
      mapRef.current = null
      map?.remove()
      protocol.tiles.delete(url)
    }
  }, [city, locations, navigate, saved])

  const category = activeWish ? wishCategoryMap[activeWish.category] : undefined

  return <section className={mapStyles.frame} aria-label={`${city.name} 지도`}>
    <div ref={container} className={mapStyles.canvas} data-tiles={rendered?.tiles} data-labels={rendered?.labels} />
    {failed && <p role="alert" className={mapStyles.fallback}>지도를 표시할 수 없어요. 온라인에서 도시 지도를 받은 뒤 다시 열어 보세요.</p>}
    {activeWish && category && <article className={mapStyles.wishCard} aria-label={`${activeWish.name} 정보`}>
      <div className={mapStyles.wishCardTop}>
        <span className={mapStyles.wishDot} style={{ background: category.color }} />
        <div className={mapStyles.wishCardText}>
          <strong>{activeWish.name}</strong>
          <span className={mapStyles.wishPlace}>{activeWish.place}{activeWish.address ? ` · ${activeWish.address}` : ''}</span>
        </div>
        <button type="button" className={mapStyles.wishClose} aria-label="장소 카드 닫기" onClick={onCloseWish}>✕</button>
      </div>
      <p className={mapStyles.wishNote}>{activeWish.note}</p>
      <div className={mapStyles.wishCardFoot}>
        <span className={styles.badge}>{category.label}</span>
        <a className={styles.secondary} href={wishMapsUrl(activeWish)} target="_blank" rel="noopener noreferrer">Google Maps</a>
      </div>
    </article>}
  </section>
}

function mapStyle(url: string, points: Point[]): StyleSpecification {
  const source = 'basemap'
  return {
    version: 8,
    glyphs: new URL(`${import.meta.env.BASE_URL}style/fonts/{fontstack}/{range}.pbf`, document.baseURI).href
      .replace(/%7B/gi, '{').replace(/%7D/gi, '}'),
    sources: {
      [source]: { type: 'vector', url: `pmtiles://${url}`, attribution: '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a> · Protomaps' },
      trip: { type: 'geojson', data: { type: 'FeatureCollection', features: points.length < 2 ? [] : [{
        type: 'Feature', geometry: { type: 'LineString', coordinates: points }, properties: {},
      }] } },
    },
    layers: [
      { id: 'background', type: 'background', paint: { 'background-color': '#eeefdf' } },
      { id: 'landcover', type: 'fill', source, 'source-layer': 'landcover', paint: { 'fill-color': '#d7e8cf', 'fill-opacity': .7 } },
      { id: 'parks', type: 'fill', source, 'source-layer': 'landuse', filter: ['match', ['get', 'kind'], ['park', 'forest', 'garden', 'recreation_ground'], true, false], paint: { 'fill-color': '#d2e5c9' } },
      { id: 'water', type: 'fill', source, 'source-layer': 'water', paint: { 'fill-color': '#afd5df' } },
      { id: 'buildings', type: 'fill', source, 'source-layer': 'buildings', minzoom: 13, paint: { 'fill-color': '#e2dcd0' } },
      { id: 'roads', type: 'line', source, 'source-layer': 'roads', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: {
        'line-color': ['match', ['get', 'kind'], ['highway', 'major_road'], '#dfaf70', 'white'],
        'line-width': ['interpolate', ['linear'], ['zoom'], 9, .65, 13, 1.9, 16, 4],
      } },
      { id: 'trip-route', type: 'line', source: 'trip', paint: { 'line-color': '#226452', 'line-width': 3, 'line-dasharray': [2, 2] } },
      { id: 'places', type: 'symbol', source, 'source-layer': 'places', filter: ['has', 'name'], layout: {
        'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']],
        'text-font': ['Noto Sans Regular'], 'text-size': 14,
      }, paint: { 'text-color': '#23434b', 'text-halo-color': '#fff', 'text-halo-width': 1.2 } },
      { id: 'road-labels', type: 'symbol', source, 'source-layer': 'roads', minzoom: 12, filter: ['has', 'name'], layout: {
        'symbol-placement': 'line', 'text-field': ['get', 'name'], 'text-font': ['Noto Sans Regular'], 'text-size': 11,
      }, paint: { 'text-color': '#364d52', 'text-halo-color': '#fff', 'text-halo-width': 1 } },
    ],
  }
}
