import { mkdirSync, readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

const [executable = 'pmtiles', build = '20261130', ...flags] = process.argv.slice(2)
if (!/^\d{8}$/.test(build)) throw new Error('빌드 날짜를 YYYYMMDD 형식으로 입력해 주세요.')
const cities = JSON.parse(readFileSync(new URL('../src/map-cities.json', import.meta.url), 'utf8'))
mkdirSync('public/maps', { recursive: true })

for (const { id, name, bbox } of cities.filter(({ id }) => !flags.some((flag) => flag.startsWith('--city=')) || flags.includes(`--city=${id}`))) {
  console.log(name)
  const args = [
    'extract', `https://build.protomaps.com/${build}.pmtiles`, `public/maps/${id}.pmtiles`,
    `--bbox=${bbox.join(',')}`, '--maxzoom=14', '--download-threads=4',
  ]
  if (flags.includes('--dry-run')) args.push('--dry-run')
  const command = spawnSync(executable, args, { stdio: 'inherit' })
  if (command.status !== 0) throw command.error ?? new Error(`${name} PMTiles 추출 실패`)
}
