import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { z } from 'zod'
import { buildEmergencyHtml } from '../src/emergency.ts'
import { scheduleSchema } from '../src/models.ts'
import { scheduleSeed, tripDays } from '../src/trip.ts'

const [input, output = 'local-output/europe-winter-emergency.html'] = process.argv.slice(2)
let schedule = scheduleSeed

if (input) {
  const raw = JSON.parse(await readFile(input, 'utf8'))
  const parsed = z.discriminatedUnion('format', [
    z.object({ format: z.literal('europe-winter-pwa'), version: z.literal(1), schedule: z.array(scheduleSchema) }),
    z.object({
      format: z.literal('europe-winter-private'), version: z.literal(1), bookings: z.array(z.object({
        scheduleId: z.string(), refCode: z.string().max(160).optional(), checkInCode: z.string().max(160).optional(),
      })),
    }),
  ]).safeParse(raw)
  if (!parsed.success) throw new Error('지원하는 버전의 전체 JSON 또는 예약 전용 JSON이 필요합니다.')
  if (parsed.data.format === 'europe-winter-pwa') schedule = parsed.data.schedule
  else {
    const records = new Map(parsed.data.bookings.map(({ scheduleId, ...codes }) => [scheduleId, codes]))
    if (records.size !== parsed.data.bookings.length || [...records.keys()].some((id) => !scheduleSeed.some((item) => item.id === id))) {
      throw new Error('예약 항목 ID가 중복되었거나 일정에 없습니다.')
    }
    schedule = scheduleSeed.map((item) => ({ ...item, ...records.get(item.id) }))
  }
}

await mkdir(dirname(output), { recursive: true })
await writeFile(output, buildEmergencyHtml(schedule, tripDays), 'utf8')
console.log(output)
