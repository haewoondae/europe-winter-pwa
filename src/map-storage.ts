export const mapCacheName = 'winter-trip-pmtiles-v1'
const mapBuild = '20261130'

export function mapArchive(id: string) {
  const base = import.meta.env.VITE_MAPS_URL || `${import.meta.env.BASE_URL}maps/`
  return new URL(`${base.replace(/\/$/, '')}/${id}.pmtiles?build=${mapBuild}`, document.baseURI).href
}

export async function cachedMap(id: string) {
  return caches.match(mapArchive(id), { cacheName: mapCacheName })
}

export async function saveMap(id: string, progress: (received: number, total: number) => void) {
  const url = mapArchive(id)
  const downloadUrl = new URL(url)
  downloadUrl.searchParams.set('download', '1')
  const response = await fetch(downloadUrl, { cache: 'no-store' })
  if (response.status !== 200 || !response.body) throw new Error('MapDownloadFailed')
  const length = response.headers.has('content-encoding') ? 0 : Number(response.headers.get('content-length'))
  const reader = response.body.getReader()
  const parts: Uint8Array<ArrayBuffer>[] = []
  let received = 0
  let lastReported = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    parts.push(new Uint8Array(value))
    received += value.byteLength
    if (received - lastReported >= 256 * 1024) {
      lastReported = received
      progress(received, length)
    }
  }
  const blob = new Blob(parts, { type: 'application/vnd.pmtiles' })
  if ((length && received !== length) || await blob.slice(0, 7).text() !== 'PMTiles') {
    throw new Error('InvalidMapArchive')
  }
  await (await caches.open(mapCacheName)).put(url, new Response(blob, { headers: {
    'Content-Type': blob.type, 'Content-Length': String(blob.size),
  } }))
  progress(received, length)
}
