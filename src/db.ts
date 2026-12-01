import Dexie, { type EntityTable } from 'dexie'
import { scheduleSeed, type ScheduleItem } from './trip'

export const db = new Dexie('europe-winter-pwa') as Dexie & {
  schedule: EntityTable<ScheduleItem, 'id'>
}

db.version(1).stores({ schedule: 'id, day' })
db.on('populate', () => db.schedule.bulkAdd(scheduleSeed))
