import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database('freecare.db');

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'staff'
  );

  CREATE TABLE IF NOT EXISTS residents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    age INTEGER NOT NULL,
    health_status TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS donations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    donor_name TEXT NOT NULL,
    amount REAL NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Seed admin if not exists
  INSERT OR IGNORE INTO users (username, password, role) VALUES ('admin', 'admin123', 'admin');
  INSERT OR IGNORE INTO users (username, password, role) VALUES ('staff', 'staff123', 'staff');
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Auth Routes
  app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE username = ? AND password = ?').get(username, password);
    if (user) {
      res.json({ id: user.id, username: user.username, role: user.role });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  });

  // Residents CRUD
  app.get('/api/residents', (req, res) => {
    const residents = db.prepare('SELECT * FROM residents ORDER BY created_at DESC').all();
    res.json(residents);
  });

  app.post('/api/residents', (req, res) => {
    const { name, age, health_status } = req.body;
    const result = db.prepare('INSERT INTO residents (name, age, health_status) VALUES (?, ?, ?)').run(name, age, health_status);
    res.json({ id: result.lastInsertRowid });
  });

  app.put('/api/residents/:id', (req, res) => {
    const { id } = req.params;
    const { name, age, health_status } = req.body;
    db.prepare('UPDATE residents SET name = ?, age = ?, health_status = ? WHERE id = ?').run(name, age, health_status, id);
    res.json({ success: true });
  });

  app.delete('/api/residents/:id', (req, res) => {
    const { id } = req.params;
    db.prepare('DELETE FROM residents WHERE id = ?').run(id);
    res.json({ success: true });
  });

  // Donations CRUD
  app.get('/api/donations', (req, res) => {
    const donations = db.prepare('SELECT * FROM donations ORDER BY created_at DESC').all();
    res.json(donations);
  });

  app.post('/api/donations', (req, res) => {
    const { donor_name, amount } = req.body;
    const result = db.prepare('INSERT INTO donations (donor_name, amount) VALUES (?, ?)').run(donor_name, amount);
    res.json({ id: result.lastInsertRowid });
  });

  // Stats
  app.get('/api/stats', (req, res) => {
    try {
      const residentCount = db.prepare('SELECT COUNT(*) as count FROM residents').get().count;
      const totalDonations = db.prepare('SELECT SUM(amount) as total FROM donations').get().total || 0;
      const healthBreakdown = db.prepare('SELECT health_status, COUNT(*) as count FROM residents GROUP BY health_status').all();
      
      // Weekly donations trend
      const recentDonations = db.prepare(`
        SELECT DATE(created_at) as date, SUM(amount) as total 
        FROM donations 
        WHERE created_at >= date('now', '-7 days')
        GROUP BY DATE(created_at) 
        ORDER BY date ASC
      `).all();
      
      res.json({
        residentCount,
        totalDonations,
        healthBreakdown,
        recentDonations
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
