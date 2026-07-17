const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const db = new sqlite3.Database('./inventory.db', (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
    db.run("PRAGMA foreign_keys = ON");
    initializeDatabase();
  }
});

function initializeDatabase() {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sku TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 0,
    last_updated DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    change_type TEXT NOT NULL,
    quantity_change INTEGER NOT NULL,
    previous_quantity INTEGER NOT NULL,
    new_quantity INTEGER NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id)
  )`);
}

const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validateSKU = (sku) => {
  return sku && sku.trim().length > 0;
};

const validatePrice = (price) => {
  return !isNaN(price) && price >= 0;
};

const validateQuantity = (quantity) => {
  return !isNaN(quantity) && Number.isInteger(quantity) && quantity >= 0;
};

app.post('/api/users', (req, res) => {
  const { email, full_name } = req.body;

  if (!email || !full_name) {
    return res.status(400).json({ error: 'Email and full name are required' });
  }

  if (!validateEmail(email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }

  if (full_name.trim().length < 2) {
    return res.status(400).json({ error: 'Full name must be at least 2 characters' });
  }

  const query = `INSERT INTO users (email, full_name) VALUES (?, ?)`;
  
  db.run(query, [email.toLowerCase().trim(), full_name.trim()], function(err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint')) {
        return res.status(409).json({ error: 'Email already registered' });
      }
      return res.status(500).json({ error: 'Database error' });
    }

    res.status(201).json({
      id: this.lastID,
      email: email.toLowerCase().trim(),
      full_name: full_name.trim(),
      message: 'User registered successfully'
    });
  });
});

app.get('/api/users', (req, res) => {
  db.all('SELECT id, email, full_name, created_at FROM users ORDER BY created_at DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

app.post('/api/products', (req, res) => {
  const { sku, name, price, quantity } = req.body;

  if (!sku || !name || price === undefined || quantity === undefined) {
    return res.status(400).json({ error: 'SKU, name, price, and quantity are required' });
  }

  if (!validateSKU(sku)) {
    return res.status(400).json({ error: 'SKU is required' });
  }

  if (name.trim().length < 2) {
    return res.status(400).json({ error: 'Product name must be at least 2 characters' });
  }

  if (!validatePrice(price)) {
    return res.status(400).json({ error: 'Price must be a valid number >= 0' });
  }

  if (!validateQuantity(quantity)) {
    return res.status(400).json({ error: 'Quantity must be a non-negative integer' });
  }

  const query = `INSERT INTO products (sku, name, price, quantity) VALUES (?, ?, ?, ?)`;
  
  db.run(query, [sku.trim().toUpperCase(), name.trim(), parseFloat(price), parseInt(quantity)], function(err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint')) {
        return res.status(409).json({ error: 'SKU already exists' });
      }
      return res.status(500).json({ error: 'Database error' });
    }

    // Log initial stock as a transaction
    const transactionQuery = `INSERT INTO transactions (product_id, change_type, quantity_change, previous_quantity, new_quantity) VALUES (?, ?, ?, ?, ?)`;
    db.run(transactionQuery, [this.lastID, 'INITIAL', parseInt(quantity), 0, parseInt(quantity)]);

    res.status(201).json({
      id: this.lastID,
      sku: sku.trim().toUpperCase(),
      name: name.trim(),
      price: parseFloat(price),
      quantity: parseInt(quantity),
      message: 'Product registered successfully'
    });
  });
});

app.get('/api/products', (req, res) => {
  db.all('SELECT id, sku, name, price, quantity, last_updated FROM products ORDER BY last_updated DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows);
  });
});

app.get('/api/products/:id', (req, res) => {
  const { id } = req.params;
  
  db.get('SELECT id, sku, name, price, quantity, last_updated FROM products WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!row) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(row);
  });
});

app.patch('/api/products/:id/quantity', (req, res) => {
  const { id } = req.params;
  const { change, operation } = req.body;

  if (!operation || !change) {
    return res.status(400).json({ error: 'Operation and change amount are required' });
  }

  if (!['increase', 'decrease'].includes(operation)) {
    return res.status(400).json({ error: 'Operation must be "increase" or "decrease"' });
  }

  if (!validateQuantity(change) || change <= 0) {
    return res.status(400).json({ error: 'Change must be a positive integer' });
  }

  db.get('SELECT id, sku, quantity FROM products WHERE id = ?', [id], (err, product) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const currentQuantity = product.quantity;
    let newQuantity;

    if (operation === 'increase') {
      newQuantity = currentQuantity + parseInt(change);
    } else {
      newQuantity = currentQuantity - parseInt(change);
      if (newQuantity < 0) {
        return res.status(400).json({ error: 'Cannot decrease quantity below zero' });
      }
    }

    db.run("BEGIN TRANSACTION", (err) => {
      if (err) {
        return res.status(500).json({ error: 'Database transaction error' });
      }

      const updateQuery = `UPDATE products SET quantity = ?, last_updated = CURRENT_TIMESTAMP WHERE id = ?`;
      db.run(updateQuery, [newQuantity, id], function(err) {
        if (err) {
          db.run("ROLLBACK");
          return res.status(500).json({ error: 'Database error' });
        }

        const transactionQuery = `INSERT INTO transactions (product_id, change_type, quantity_change, previous_quantity, new_quantity) VALUES (?, ?, ?, ?, ?)`;
        db.run(transactionQuery, [
          id,
          operation.toUpperCase(),
          operation === 'increase' ? parseInt(change) : -parseInt(change),
          currentQuantity,
          newQuantity
        ], (err) => {
          if (err) {
            db.run("ROLLBACK");
            return res.status(500).json({ error: 'Database error' });
          }

          db.run("COMMIT", (err) => {
            if (err) {
              return res.status(500).json({ error: 'Database commit error' });
            }

            res.json({
              id: product.id,
              sku: product.sku,
              previous_quantity: currentQuantity,
              new_quantity: newQuantity,
              message: `Quantity ${operation === 'increase' ? 'increased' : 'decreased'} successfully`
            });
          });
        });
      });
    });
  });
});

app.get('/api/transactions', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  db.get('SELECT COUNT(*) as total FROM transactions', [], (err, countResult) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    const total = countResult.total;

    const query = `
      SELECT t.id, p.sku as product_sku, t.change_type, t.quantity_change, 
             t.previous_quantity, t.new_quantity, t.timestamp
      FROM transactions t
      JOIN products p ON t.product_id = p.id
      ORDER BY t.timestamp DESC
      LIMIT ? OFFSET ?
    `;

    db.all(query, [limit, offset], (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      res.json({
        transactions: rows,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      });
    });
  });
});

app.get('/api/products/:id/transactions', (req, res) => {
  const { id } = req.params;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  db.get('SELECT COUNT(*) as total FROM transactions WHERE product_id = ?', [id], (err, countResult) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    const total = countResult.total;

    const query = `
      SELECT t.id, p.sku as product_sku, t.change_type, t.quantity_change, 
             t.previous_quantity, t.new_quantity, t.timestamp
      FROM transactions t
      JOIN products p ON t.product_id = p.id
      WHERE t.product_id = ?
      ORDER BY t.timestamp DESC
      LIMIT ? OFFSET ?
    `;

    db.all(query, [id, limit, offset], (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      res.json({
        transactions: rows,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      });
    });
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
