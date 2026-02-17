import initSqlJs from 'sql.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let db = null;

// Initialize database
const initDatabase = async () => {
  const SQL = await initSqlJs();
  const dbPath = path.join(__dirname, 'gym.db');
  
  // Load existing database or create new one
  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath);
    db = new SQL.Database(buffer);
    console.log('✅ Database loaded from file');
  } else {
    db = new SQL.Database();
    console.log('✅ New database created');
  }

  createTables();
  seedData();
  saveDatabase();
};

// Save database to file
const saveDatabase = () => {
  const dbPath = path.join(__dirname, 'gym.db');
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(dbPath, buffer);
};

// Create tables
const createTables = () => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      phone TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS programs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      duration TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      price REAL NOT NULL,
      image_url TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS memberships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      program_id INTEGER NOT NULL,
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS contact_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  console.log('✅ Database tables created successfully');
};

// Seed initial data
const seedData = () => {
  const result = db.exec('SELECT COUNT(*) as count FROM programs');
  const count = result.length > 0 ? result[0].values[0][0] : 0;
  
  if (count === 0) {
    const programs = [
      ['Strength Training', 'Build raw power and muscle mass with progressive overload training. Focus on compound movements and heavy lifting.', 'STRENGTH', '12 weeks', 'Intermediate', 299.99, 'strength.jpg'],
      ['HIIT Conditioning', 'Enhance endurance and cardiovascular performance with High-Intensity Interval Training.', 'CONDITIONING', '8 weeks', 'Advanced', 249.99, 'conditioning.jpg'],
      ['Athletic Performance', 'Develop explosive power, speed, and agility for peak athletic performance.', 'ATHLETICS', '10 weeks', 'Advanced', 349.99, 'athletics.jpg'],
      ['Beginner Fitness', 'Perfect for those starting their fitness journey. Learn proper form and build a solid foundation.', 'STRENGTH', '6 weeks', 'Beginner', 199.99, 'beginner.jpg'],
      ['Weight Loss Program', 'Comprehensive program combining cardio, strength training, and nutrition guidance for optimal fat loss.', 'CONDITIONING', '12 weeks', 'Beginner', 279.99, 'weightloss.jpg'],
      ['Powerlifting', 'Master the big three: Squat, Bench Press, and Deadlift. Compete or just get incredibly strong.', 'STRENGTH', '16 weeks', 'Advanced', 399.99, 'powerlifting.jpg']
    ];

    programs.forEach(program => {
      db.run(
        'INSERT INTO programs (name, description, category, duration, difficulty, price, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)',
        program
      );
    });

    saveDatabase();
    console.log('✅ Initial programs data seeded');
  }
};

// Helper functions to mimic better-sqlite3 API
export const getDatabase = () => db;

export const runQuery = (sql, params = []) => {
  db.run(sql, params);
  saveDatabase();
  return { lastInsertRowid: db.exec('SELECT last_insert_rowid()')[0].values[0][0] };
};

export const getOne = (sql, params = []) => {
  const result = db.exec(sql, params);
  if (result.length === 0 || result[0].values.length === 0) return null;
  
  const columns = result[0].columns;
  const values = result[0].values[0];
  const obj = {};
  columns.forEach((col, i) => obj[col] = values[i]);
  return obj;
};

export const getAll = (sql, params = []) => {
  const result = db.exec(sql, params);
  if (result.length === 0) return [];
  
  const columns = result[0].columns;
  return result[0].values.map(row => {
    const obj = {};
    columns.forEach((col, i) => obj[col] = row[i]);
    return obj;
  });
};

export { initDatabase, saveDatabase };
