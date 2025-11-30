// app.js (Simple Books API) — CORS enabled + JSON parse error handler
const express = require('express');
const cors = require('cors');
const pool = require('./db');  // db.js should export mysql2/promise pool
require('dotenv').config();

const app = express();

// Enable CORS for all origins (simple & permissive for local dev)
app.use(cors());

// Parse JSON bodies
app.use(express.json());

// Better error for invalid JSON bodies (returns JSON instead of HTML)
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    console.error('Invalid JSON received:', err.message);
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }
  next(err);
});

const PORT = process.env.PORT || 4000;

/* --------------------------------
   AUTH ROUTES (plain text passwords)
   -------------------------------- */

// Register
app.post('/auth/register', async (req, res) => {
  const { name, email, password } = req.body || {};

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'name, email and password are required' });
  }

  try {
    const [rows] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (rows.length > 0) return res.status(400).json({ error: 'Email already registered' });

    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, password]
    );

    const user = { id: result.insertId, name, email };
    res.json({ message: 'Registered', user });

  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Login
app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'email and password are required' });

  try {
    const [rows] = await pool.execute('SELECT id, name, email, password FROM users WHERE email = ?', [email]);
    if (rows.length === 0) return res.status(400).json({ error: 'Invalid credentials' });

    const user = rows[0];
    if (user.password !== password) return res.status(400).json({ error: 'Invalid credentials' });

    res.json({ message: 'Logged in', user: { id: user.id, name: user.name, email: user.email } });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

/* --------------------------------
   BOOK ROUTES
   -------------------------------- */

// Add book
app.post('/books', async (req, res) => {
  const { user_id, title, author, description } = req.body || {};
  if (!user_id || !title) return res.status(400).json({ error: 'user_id and title are required' });

  try {
    const [result] = await pool.execute(
      'INSERT INTO books (user_id, title, author, description) VALUES (?, ?, ?, ?)',
      [user_id, title, author || '', description || null]
    );

    res.status(201).json({
      id: result.insertId,
      user_id,
      title,
      author: author || '',
      description: description || null
    });

  } catch (err) {
    console.error('Create book error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// List books
app.get('/books', async (req, res) => {
  const userId = req.query.userId;

  try {
    if (userId) {
      const [rows] = await pool.execute(
        'SELECT id, user_id, title, author, description, created_at FROM books WHERE user_id = ?',
        [userId]
      );
      return res.json(rows);
    }

    const [rows] = await pool.execute(
      'SELECT id, user_id, title, author, description, created_at FROM books ORDER BY created_at DESC'
    );
    res.json(rows);

  } catch (err) {
    console.error('Get books error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Root
app.get('/', (req, res) => res.send('Simple Books API (Register, Login, List Books, Create Books)'));

// Start
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
