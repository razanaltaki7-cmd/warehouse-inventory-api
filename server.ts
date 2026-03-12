import express from 'express';
import { getDatabase, initializeDatabase } from './database';

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

let db: any = null;

/**
 * Fetch all inventory items.
 */
app.get('/items', (req, res) => {
  if (!db) {
    res.status(500).json({ error: 'Database not initialized' });
    return;
  }
  db.all('SELECT * FROM items', (err: any, rows: any) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

/**
 * Create a new inventory item.
 * Expects `name`, `sku`, and `quantity` in the request body.
 */
app.post('/items', (req, res) => {
  const { name, sku, quantity } = req.body;
  
  // Fixed validation check
  if (!name || !sku || quantity === undefined || quantity === null) {
    res.status(400).json({ error: 'Name, sku, and quantity are required' });
    return;
  }
  
  if (!db) {
    res.status(500).json({ error: 'Database not initialized' });
    return;
  }
  
  // Capture this before the callback
  const self = this;
  
  db.run(
    'INSERT INTO items (name, sku, quantity) VALUES (?, ?, ?)',
    [name, sku, quantity],
    function(err: any) {
      if (err) {
        console.error('Database error:', err.message);
        res.status(500).json({ error: err.message });
        return;
      }
      // Use the captured this
      const lastID = (self as any).lastID;
      res.status(201).json({ id: lastID, name, sku, quantity });
    }
  );
});

/**
 * Search items by exact name match using parameterized SQL.
 * Query string: `q`.
 */
app.get('/search', (req, res) => {
  if (!db) {
    res.status(500).json({ error: 'Database not initialized' });
    return;
  }
  const query = req.query.q as string;
  db.all('SELECT * FROM items WHERE name = ?', [query], (err: any, rows: any) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

/**
 * Calculate a restock priority score from the current quantity.
 *
 * Higher scores indicate higher restock urgency:
 * - quantity < 10 => 10 (high)
 * - quantity < 20 => 5 (medium)
 * - quantity >= 20 => 0 (low)
 */
function calculateRestockPriority(quantity: number): number {
  let score = 0;
  if (quantity < 10) {
    score = 10;
  } else if (quantity < 20) {
    score = 5;
  } else {
    score = 0;
  }
  return score;
}

// 4. Start Server (Must be at the end)
initializeDatabase()
  .then(() => {
    db = getDatabase();
    console.log('Database initialized successfully');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((error: Error) => {
    console.error('Database initialization error:', error.message);
    process.exit(1);
  });

// Add this line at the end
export default app;