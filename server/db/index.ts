import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const path = resolve(process.cwd(), 'data/app.db')

mkdirSync(dirname(path), { recursive: true })

const sqlite = new Database(path)

sqlite.pragma('foreign_keys = ON')

export const db = drizzle(sqlite)
