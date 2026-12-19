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
        'Chef Combos & Value Platters',
        'Starters & Tandoor',
        'Main Course & Curries',
        'Biryani & Breads',
        'South Indian & Dosa Specials',
        'Mocktails & Beverages',
        'Indian & Classic Desserts',
      ];

      const categoryIds = {};
      for (const name of categories) {
        const result = insertCategory.run(name);
        categoryIds[name] = result.lastInsertRowid;
      }

      // Authentic Indian Restaurant Menu — 46 Dishes & Combos (Prices in INR)
      const items = [
        // Chef Combos & Value Platters (6)
        ['Chef Combos & Value Platters', 'Royal Dum Biryani Feast Combo', 540, '/images/chicken-biryani.jpg', 0, 1],
        ['Chef Combos & Value Platters', 'Pure Veg Tandoor & Curry Platter', 680, '/images/paneer-butter-masala.jpg', 1, 1],
        ['Chef Combos & Value Platters', 'South Indian Dosa & Filter Coffee Combo', 380, '/images/masala-dosa.jpg', 1, 1],
        ['Chef Combos & Value Platters', 'Butter Chicken & Garlic Naan Family Combo', 620, '/images/butter-chicken.jpg', 0, 1],
        ['Chef Combos & Value Platters', 'Paneer Tikka & Dal Makhani Thali', 490, '/images/paneer-tikka.jpg', 1, 1],
        ['Chef Combos & Value Platters', 'Grand Non-Veg Kebab & Biryani Platter', 790, '/images/mutton-biryani.jpg', 0, 1],

        // Starters & Tandoor (7)
        ['Starters & Tandoor', 'Tandoori Paneer Tikka', 260, '/images/paneer-tikka.jpg', 1, 1],
        ['Starters & Tandoor', 'Spicy Chicken 65', 310, '/images/tandoori-wings.jpg', 0, 1],
        ['Starters & Tandoor', 'Crispy Masala Fries', 150, '/images/masala-fries.jpg', 1, 1],
        ['Starters & Tandoor', 'Amritsari Fish Tikka', 350, '/images/fish-fingers.jpg', 0, 1],
        ['Starters & Tandoor', 'Hara Bhara Kabab', 210, '/images/hara-bhara-kabab.jpg', 1, 1],
        ['Starters & Tandoor', 'Tandoori Malai Broccoli', 240, '/images/malai-broccoli.jpg', 1, 1],
        ['Starters & Tandoor', 'Chicken Reshmi Kabab', 330, '/images/chicken-kabab.jpg', 0, 1],

        // Main Course & Curries (7)
        ['Main Course & Curries', 'Paneer Butter Masala', 290, '/images/paneer-butter-masala.jpg', 1, 1],
        ['Main Course & Curries', 'Murgh Makhani (Butter Chicken)', 360, '/images/butter-chicken.jpg', 0, 1],
        ['Main Course & Curries', 'Dal Makhani', 240, '/images/dal-makhani.jpg', 1, 1],
        ['Main Course & Curries', 'Kashmiri Mutton Rogan Josh', 440, '/images/mutton-rogan-josh.jpg', 0, 1],
        ['Main Course & Curries', 'Kadai Paneer', 280, '/images/kadai-paneer.jpg', 1, 1],
        ['Main Course & Curries', 'Palak Paneer', 270, '/images/palak-paneer.jpg', 1, 1],
        ['Main Course & Curries', 'Goan Prawn Curry', 450, '/images/prawn-curry.jpg', 0, 1],

        // Biryani & Breads (7)
        ['Biryani & Breads', 'Hyderabadi Chicken Dum Biryani', 360, '/images/chicken-biryani.jpg', 0, 1],
        ['Biryani & Breads', 'Veg Dum Handi Biryani', 280, '/images/veg-biryani.jpg', 1, 1],
        ['Biryani & Breads', 'Butter Garlic Naan (2 Pcs)', 95, '/images/garlic-naan.jpg', 1, 1],
        ['Biryani & Breads', 'Cheese Kulcha & Tandoori Roti', 140, '/images/tandoori-pizza.jpg', 1, 1],
        ['Biryani & Breads', 'Lucknowi Mutton Dum Biryani', 450, '/images/mutton-biryani.jpg', 0, 1],
        ['Biryani & Breads', 'Paneer Tikka Biryani', 320, '/images/paneer-biryani.jpg', 1, 1],
        ['Biryani & Breads', 'Laccha Paratha (2 Pcs)', 90, '/images/laccha-paratha.jpg', 1, 1],

        // South Indian & Dosa Specials (5)
        ['South Indian & Dosa Specials', 'Mysore Masala Dosa', 160, '/images/masala-dosa.jpg', 1, 1],
        ['South Indian & Dosa Specials', 'Ghee Roast Plain Dosa', 130, '/images/ghee-dosa.jpg', 1, 1],
        ['South Indian & Dosa Specials', 'Idli Vada Sambar Combo', 110, '/images/idli-vada.jpg', 1, 1],
        ['South Indian & Dosa Specials', 'Rava Onion Uttapam', 150, '/images/uttapam.jpg', 1, 1],
        ['South Indian & Dosa Specials', 'Chettinad Chicken Pepper Fry', 340, '/images/chettinad-chicken.jpg', 0, 1],

        // Mocktails & Beverages (7)
        ['Mocktails & Beverages', 'Kesar Mango Lassi', 120, '/images/mango-lassi.jpg', 1, 1],
        ['Mocktails & Beverages', 'Pudina Nimbu Shikanji', 110, '/images/mint-mojito.jpg', 1, 1],
        ['Mocktails & Beverages', 'Adrak Masala Chai', 60, '/images/masala-chai.jpg', 1, 1],
        ['Mocktails & Beverages', 'South Indian Filter Cold Coffee', 140, '/images/cold-brew.jpg', 1, 1],
        ['Mocktails & Beverages', 'Royal Rose Falooda', 150, '/images/rose-falooda.jpg', 1, 1],
        ['Mocktails & Beverages', 'Kokum Jeera Cooler', 110, '/images/kokum-cooler.jpg', 1, 1],
        ['Mocktails & Beverages', 'Fresh Watermelon Juice', 120, '/images/watermelon-juice.jpg', 1, 1],

        // Indian & Classic Desserts (7)
        ['Indian & Classic Desserts', 'Hot Gulab Jamun (2 Pcs)', 110, '/images/gulab-jamun.jpg', 1, 1],
        ['Indian & Classic Desserts', 'Kesar Pista Rasmalai', 150, '/images/rasmalai.jpg', 1, 1],
        ['Indian & Classic Desserts', 'Warm Chocolate Walnut Brownie', 190, '/images/sizzling-brownie.jpg', 1, 1],
        ['Indian & Classic Desserts', 'Royal Shahi Tukda', 180, '/images/tiramisu.jpg', 1, 1],
        ['Indian & Classic Desserts', 'Matka Malai Kulfi', 130, '/images/matka-kulfi.jpg', 1, 1],
        ['Indian & Classic Desserts', 'Gajar Ka Halwa', 160, '/images/gajar-halwa.jpg', 1, 1],
        ['Indian & Classic Desserts', 'Moong Dal Halwa', 170, '/images/moong-halwa.jpg', 1, 1],
      ];

      for (const [catName, name, price, imageUrl, isVeg, isAvailable] of items) {
        insertItem.run(categoryIds[catName], name, price, imageUrl, isVeg, isAvailable);
      }
    });

    seedCatalog();
  }

  // Ensure Chef Combos & Value Platters are seeded even on existing databases
  const comboCat = db
    .prepare('SELECT id FROM categories WHERE name = ?')
    .get('Chef Combos & Value Platters');
  if (!comboCat) {
    const insertComboCat = db.prepare('INSERT INTO categories (name) VALUES (?)');
    const insertComboItem = db.prepare(`
      INSERT INTO menu_items (category_id, name, price, image_url, is_veg, is_available)
      VALUES (?, ?, ?, ?, ?, 1)
    `);
    const addCombosTx = db.transaction(() => {
      const catId = insertComboCat.run('Chef Combos & Value Platters').lastInsertRowid;
      const combos = [
        ['Royal Dum Biryani Feast Combo', 540, '/images/chicken-biryani.jpg', 0],
        ['Pure Veg Tandoor & Curry Platter', 680, '/images/paneer-butter-masala.jpg', 1],
        ['South Indian Dosa & Filter Coffee Combo', 380, '/images/masala-dosa.jpg', 1],
        ['Butter Chicken & Garlic Naan Family Combo', 620, '/images/butter-chicken.jpg', 0],
        ['Paneer Tikka & Dal Makhani Thali', 490, '/images/paneer-tikka.jpg', 1],
        ['Grand Non-Veg Kebab & Biryani Platter', 790, '/images/mutton-biryani.jpg', 0],
      ];
      for (const [name, price, imageUrl, isVeg] of combos) {
        insertComboItem.run(catId, name, price, imageUrl, isVeg);
      }
    });
    addCombosTx();
  }
}
