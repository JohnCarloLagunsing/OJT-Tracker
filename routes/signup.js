import express from 'express';
import sqlite3 from 'sqlite3';
import path from 'path';
import bcrypt from 'bcrypt';
import validator from 'validator';
import rateLimit from 'express-rate-limit'; // for email and password validation
const saltRounds = 10;


const signupLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit to 5 signup requests per IP
  message: { error: 'Too many signup attempts. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});
const router = express.Router();

const dbPath = path.resolve('./server/ojt-tracker.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) console.error('DB connection error:', err.message);
  else console.log('✅ Connected to SQLite database.');
});

// Force unique username and email using constraints
db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL
  )`
);

// Main Signup Route
router.post('/',signupLimiter, (req, res) => {
  const { username, email, password } = req.body;

  // Basic empty check
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'All fields are required.' });
  }

  // Validate email
  if (!validator.isEmail(email)) {
    return res.status(400).json({ error: 'Invalid email format.' });
  }

  // Password strength validation (at least 8 chars, 1 uppercase, 1 lowercase, 1 number)
  const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
  if (!strongPasswordRegex.test(password)) {
    return res.status(400).json({
      error: 'Password must be at least 8 characters and include an uppercase letter, lowercase letter, and a number.',
    });
  }

  // Hash password
  bcrypt.hash(password, saltRounds, (err, hashedPassword) => {
    if (err) {
      console.error('Hashing error:', err.message);
      return res.status(500).json({ error: 'Password hashing failed.' });
    }

    const query = `INSERT INTO users (username, email, password) VALUES (?, ?, ?)`;
    db.run(query, [username, email, hashedPassword], function (err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          const conflictField = err.message.includes('.username') ? 'Username' : 'Email';
          return res.status(409).json({ error: `${conflictField} already exists.` });
        }

        console.error('Insert error:', err.message);
        return res.status(500).json({ error: 'Database error.' });
      }

      res.status(200).json({
        message: 'User created successfully',
        userId: this.lastID,
      });
    });
  });
});

// Username check route
router.post('/check-username', (req, res) => {
  const { username } = req.body;

  if (!username) {
    return res.status(400).json({ error: 'Username is required.' });
  }

  const query = `SELECT id FROM users WHERE username = ?`;
  db.get(query, [username], (err, row) => {
    if (err) {
      console.error('Username check error:', err.message);
      return res.status(500).json({ error: 'Database error.' });
    }

    res.status(200).json({ exists: !!row });
  });
});

// Email check route
router.post('/check-email', (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required.' });
  }

  const query = `SELECT id FROM users WHERE email = ?`;
  db.get(query, [email], (err, row) => {
    if (err) {
      console.error('Email check error:', err.message);
      return res.status(500).json({ error: 'Database error.' });
    }

    res.status(200).json({ exists: !!row });
  });
});

export default router;
