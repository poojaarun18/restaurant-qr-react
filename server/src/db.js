import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

let Database = null;
try {
  Database = (await import('better-sqlite3')).default;
} catch {
  Database = null;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const defaultDbPath = process.env.VERCEL
  ? '/tmp/restaurant.db'
  : path.resolve(__dirname, '../data/restaurant.db');
const configuredPath = process.env.VERCEL
  ? '/tmp/restaurant.db'
  : process.env.DB_PATH
    ? path.resolve(__dirname, '../', process.env.DB_PATH)
    : defaultDbPath;

export let db = null;
if (Database) {
  fs.mkdirSync(path.dirname(configuredPath), { recursive: true });
  db = new Database(configuredPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
}

export function initDatabase() {
  if (!db) return;
  db.exec(`
    CREATE TABLE IF NOT EXISTS tables (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      table_number INTEGER NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS menu_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      price REAL NOT NULL CHECK (price >= 0),
      image_url TEXT NOT NULL DEFAULT '',
      is_veg INTEGER NOT NULL DEFAULT 1 CHECK (is_veg IN (0, 1)),
      is_available INTEGER NOT NULL DEFAULT 1 CHECK (is_available IN (0, 1)),
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      table_number INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Preparing', 'Ready', 'Served')),
      total REAL NOT NULL CHECK (total >= 0),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      menu_item_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      note TEXT NOT NULL DEFAULT '',
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS event_contracts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      event_type TEXT NOT NULL,
      event_date TEXT NOT NULL,
      venue TEXT NOT NULL,
      guests INTEGER NOT NULL CHECK (guests >= 10),
      menu_package TEXT NOT NULL,
      per_plate_rate REAL NOT NULL CHECK (per_plate_rate > 0),
      total_amount REAL NOT NULL CHECK (total_amount > 0),
      notes TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Confirmed', 'Completed')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  seedDatabase();
}

function seedDatabase() {
  const tableCount = db.prepare('SELECT COUNT(*) AS count FROM tables').get().count;
  const categoryCount = db.prepare('SELECT COUNT(*) AS count FROM categories').get().count;
  const itemCount = db.prepare('SELECT COUNT(*) AS count FROM menu_items').get().count;

  if (tableCount === 0) {
    const insertTable = db.prepare('INSERT INTO tables (table_number) VALUES (?)');
    const seedTables = db.transaction(() => {
      for (let num = 1; num <= 10; num += 1) {
        insertTable.run(num);
      }
    });
    seedTables();
  }

  if (categoryCount === 0 && itemCount === 0) {
    const insertCategory = db.prepare('INSERT INTO categories (name) VALUES (?)');
    const insertItem = db.prepare(`
      INSERT INTO menu_items (category_id, name, price, image_url, is_veg, is_available)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const seedCatalog = db.transaction(() => {
      const categories = [
        'Starters & Tandoor',
        'Main Course & Curries',
        'Biryani & Breads',
        'Mocktails & Beverages',
        'Indian & Classic Desserts',
      ];

      const categoryIds = {};
      for (const name of categories) {
        const result = insertCategory.run(name);
        categoryIds[name] = result.lastInsertRowid;
      }

      // Authentic Indian Restaurant Menu (Prices in INR)
      const items = [
        // Starters & Tandoor (4)
        ['Starters & Tandoor', 'Tandoori Paneer Tikka', 260, '/images/paneer-tikka.jpg', 1, 1],
        ['Starters & Tandoor', 'Spicy Chicken 65', 310, '/images/tandoori-wings.jpg', 0, 1],
        ['Starters & Tandoor', 'Crispy Masala Fries', 150, '/images/masala-fries.jpg', 1, 1],
        ['Starters & Tandoor', 'Amritsari Fish Tikka', 350, '/images/fish-fingers.jpg', 0, 1],

        // Main Course & Curries (4)
        ['Main Course & Curries', 'Paneer Butter Masala', 290, '/images/paneer-butter-masala.jpg', 1, 1],
        ['Main Course & Curries', 'Murgh Makhani (Butter Chicken)', 360, '/images/butter-chicken.jpg', 0, 1],
        ['Main Course & Curries', 'Dal Makhani', 240, '/images/dal-makhani.jpg', 1, 1],
        ['Main Course & Curries', 'Kashmiri Mutton Rogan Josh', 440, '/images/mutton-rogan-josh.jpg', 0, 1],

        // Biryani & Breads (4)
        ['Biryani & Breads', 'Hyderabadi Chicken Dum Biryani', 360, '/images/chicken-biryani.jpg', 0, 1],
        ['Biryani & Breads', 'Veg Dum Handi Biryani', 280, '/images/veg-biryani.jpg', 1, 1],
        ['Biryani & Breads', 'Butter Garlic Naan (2 Pcs)', 95, '/images/garlic-naan.jpg', 1, 1],
        ['Biryani & Breads', 'Cheese Kulcha & Tandoori Roti', 140, '/images/tandoori-pizza.jpg', 1, 1],

        // Mocktails & Beverages (4)
        ['Mocktails & Beverages', 'Kesar Mango Lassi', 120, '/images/mango-lassi.jpg', 1, 1],
        ['Mocktails & Beverages', 'Pudina Nimbu Shikanji', 110, '/images/mint-mojito.jpg', 1, 1],
        ['Mocktails & Beverages', 'Adrak Masala Chai', 60, '/images/masala-chai.jpg', 1, 1],
        ['Mocktails & Beverages', 'South Indian Filter Cold Coffee', 140, '/images/cold-brew.jpg', 1, 1],

        // Indian & Classic Desserts (4)
        ['Indian & Classic Desserts', 'Hot Gulab Jamun (2 Pcs)', 110, '/images/gulab-jamun.jpg', 1, 1],
        ['Indian & Classic Desserts', 'Kesar Pista Rasmalai', 150, '/images/rasmalai.jpg', 1, 1],
        ['Indian & Classic Desserts', 'Warm Chocolate Walnut Brownie', 190, '/images/sizzling-brownie.jpg', 1, 1],
        ['Indian & Classic Desserts', 'Royal Shahi Tukda', 180, '/images/tiramisu.jpg', 1, 1],
      ];

      for (const [catName, name, price, imageUrl, isVeg, isAvailable] of items) {
        insertItem.run(categoryIds[catName], name, price, imageUrl, isVeg, isAvailable);
      }
    });

    seedCatalog();
  }
}
