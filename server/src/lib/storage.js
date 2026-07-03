const fs = require('fs/promises')
const fsSync = require('fs')
const path = require('path')
const { DatabaseSync } = require('node:sqlite')

const DATA_DIR = path.resolve(__dirname, '../../data')
const HISTORY_PATH = path.resolve(DATA_DIR, 'history.json')
const DATABASE_PATH = path.resolve(DATA_DIR, 'history.db')
let database

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true })
}

function mapRowToHistoryItem(row) {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    summary: row.summary,
    createdAt: row.created_at,
    payload: JSON.parse(row.payload_json),
  }
}

async function migrateJsonHistoryIfNeeded(db) {
  const row = db.prepare('SELECT COUNT(*) AS count FROM history_items').get()
  if (row.count > 0 || !fsSync.existsSync(HISTORY_PATH)) {
    return
  }

  const raw = await fs.readFile(HISTORY_PATH, 'utf8')
  const items = JSON.parse(raw)

  const insertStatement = db.prepare(`
    INSERT OR REPLACE INTO history_items (id, type, title, summary, created_at, payload_json)
    VALUES (?, ?, ?, ?, ?, ?)
  `)

  for (const item of items) {
    insertStatement.run(
      item.id,
      item.type,
      item.title,
      item.summary,
      item.createdAt,
      JSON.stringify(item.payload),
    )
  }
}

async function getDatabase() {
  if (database) {
    return database
  }

  await ensureDataDir()
  database = new DatabaseSync(DATABASE_PATH)
  database.exec(`
    CREATE TABLE IF NOT EXISTS history_items (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      created_at TEXT NOT NULL,
      payload_json TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_history_created_at ON history_items(created_at DESC);
  `)

  await migrateJsonHistoryIfNeeded(database)
  return database
}

async function readHistory() {
  const db = await getDatabase()
  const rows = db
    .prepare(
      `
        SELECT id, type, title, summary, created_at, payload_json
        FROM history_items
        ORDER BY created_at DESC
        LIMIT 20
      `,
    )
    .all()

  return rows.map(mapRowToHistoryItem)
}

async function saveHistoryItem(item) {
  const db = await getDatabase()
  db.prepare(
    `
      INSERT OR REPLACE INTO history_items (id, type, title, summary, created_at, payload_json)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
  ).run(item.id, item.type, item.title, item.summary, item.createdAt, JSON.stringify(item.payload))

  db.prepare(
    `
      DELETE FROM history_items
      WHERE id NOT IN (
        SELECT id
        FROM history_items
        ORDER BY created_at DESC
        LIMIT 20
      )
    `,
  ).run()

  return item
}

async function getHistoryItem(id) {
  const db = await getDatabase()
  const row = db
    .prepare(
      `
        SELECT id, type, title, summary, created_at, payload_json
        FROM history_items
        WHERE id = ?
      `,
    )
    .get(id)

  return row ? mapRowToHistoryItem(row) : null
}

async function clearHistory() {
  const db = await getDatabase()
  db.prepare('DELETE FROM history_items').run()
}

module.exports = {
  clearHistory,
  getHistoryItem,
  readHistory,
  saveHistoryItem,
}
