import Database from "better-sqlite3"
import path from "path"
import fs from "fs"

// ─── Exported types ────────────────────────────────────────────────────────────

export type Product = {
  id: number
  name: string
  artist: string
  price: number
  category: string
  genre: string
  year: number | null
  description: string | null
  image_url: string | null
  stock: number
  created_at: string
}

export type Order = {
  id: number
  customer_name: string
  customer_email: string
  customer_address: string
  total: number
  status: "pending" | "processing" | "shipped" | "delivered"
  created_at: string
}

export type OrderItem = {
  id: number
  order_id: number
  product_id: number
  quantity: number
  price: number
}

// ─── DB singleton ──────────────────────────────────────────────────────────────

const DB_PATH = path.join(process.cwd(), "data", "the-crate.db")

const dataDir = path.dirname(DB_PATH)
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

let _db: Database.Database | null = null

export function getDb(): Database.Database {
  if (!_db) {
    _db = new Database(DB_PATH)
    _db.pragma("journal_mode = WAL")
    _db.pragma("foreign_keys = ON")
    initSchema(_db)
    seedIfEmpty(_db)
  }
  return _db
}

// ─── Schema ────────────────────────────────────────────────────────────────────

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      artist TEXT NOT NULL,
      price REAL NOT NULL,
      category TEXT NOT NULL,
      genre TEXT NOT NULL,
      year INTEGER,
      description TEXT,
      image_url TEXT,
      stock INTEGER DEFAULT 10,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_address TEXT NOT NULL,
      total REAL NOT NULL,
      status TEXT DEFAULT 'pending',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id),
      product_id INTEGER NOT NULL REFERENCES products(id),
      quantity INTEGER NOT NULL,
      price REAL NOT NULL
    );
  `)
}

// ─── Seed ──────────────────────────────────────────────────────────────────────

export const SEED_ALBUMS: Array<[string, string, number, string, string, number, string, string]> = [
  ["Kind of Blue", "Miles Davis", 28.99, "vinyl", "Jazz", 1959, "The best-selling jazz album of all time. Modal jazz at its finest.", "/covers/kind-of-blue.jpg"],
  ["Rumours", "Fleetwood Mac", 26.99, "vinyl", "Rock", 1977, "Eleven songs, each a masterpiece. The album that defined an era.", "/covers/rumours.jpg"],
  ["Purple Rain", "Prince", 29.99, "vinyl", "Funk/Soul", 1984, "A soundtrack and a statement. Prince at the height of his powers.", "/covers/purple-rain.jpg"],
  ["Blue", "Joni Mitchell", 24.99, "vinyl", "Folk", 1971, "Raw, confessional, and achingly beautiful. A landmark of singer-songwriter craft.", "/covers/blue.jpg"],
  ["Thriller", "Michael Jackson", 27.99, "vinyl", "Pop", 1982, "The best-selling album of all time. Eight singles, zero filler.", "/covers/thriller.jpg"],
  ["Led Zeppelin IV", "Led Zeppelin", 25.99, "vinyl", "Rock", 1971, "Stairway, Black Dog, When the Levee Breaks. Need we say more.", "/covers/lz4.jpg"],
  ["What's Going On", "Marvin Gaye", 23.99, "vinyl", "Soul", 1971, "Social commentary wrapped in the smoothest music ever recorded.", "/covers/whats-going-on.jpg"],
  ["Nevermind", "Nirvana", 22.99, "vinyl", "Grunge", 1991, "The record that changed everything. Still sounds like the future.", "/covers/nevermind.jpg"],
  ["Talking Book", "Stevie Wonder", 24.99, "vinyl", "Funk/Soul", 1972, "The beginning of Stevie's golden run. Perfect from start to finish.", "/covers/talking-book.jpg"],
  ["The Dark Side of the Moon", "Pink Floyd", 31.99, "vinyl", "Progressive Rock", 1973, "50 years on the charts. Still the definitive headphone album.", "/covers/dsotm.jpg"],
  ["Highway to Hell", "AC/DC", 21.99, "vinyl", "Rock", 1979, "Bon Scott's last album and one of rock's greatest. Pure energy on wax.", "/covers/highway.jpg"],
  ["Graceland", "Paul Simon", 22.99, "vinyl", "World", 1986, "South African rhythms meet American songwriting. A genre-defining hybrid.", "/covers/graceland.jpg"],
]

function seedIfEmpty(db: Database.Database) {
  const count = (db.prepare("SELECT COUNT(*) as c FROM products").get() as { c: number }).c
  if (count > 0) return

  const insert = db.prepare(`
    INSERT INTO products (name, artist, price, category, genre, year, description, image_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `)

  const seedAll = db.transaction(() => {
    for (const r of SEED_ALBUMS) insert.run(...r)
  })
  seedAll()
}
