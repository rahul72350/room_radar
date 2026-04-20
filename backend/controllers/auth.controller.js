const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// ─── Helper: generate JWT ───────────────────────────────────
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, role: user.role, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// ─── REGISTER ───────────────────────────────────────────────
const register = async (req, res) => {
  const { name, email, phone, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  if (!['student', 'owner'].includes(role)) {
    return res.status(400).json({ message: 'Role must be student or owner' });
  }

  try {
    // Check duplicate email
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const [result] = await db.query(
      `INSERT INTO users (name, email, phone, password, role)
       VALUES (?, ?, ?, ?, ?)`,
      [name, email, phone || null, hashedPassword, role]
    );

    const userId = result.insertId;

    // Fetch the new user
    const [[user]] = await db.query(
      'SELECT id, name, email, role, avatar, trust_score FROM users WHERE id = ?',
      [userId]
    );

    const token = generateToken(user);

    res.status(201).json({
      message: 'Registration successful',
      token,
      user
    });

  } catch (err) {
    console.error('Register error:', err.message);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// ─── LOGIN ───────────────────────────────────────────────────
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    const [[user]] = await db.query(
      'SELECT id, name, email, phone, role, avatar, trust_score, password FROM users WHERE email = ?',
      [email]
    );

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Don't send password in response
    delete user.password;

    const token = generateToken(user);

    res.json({
      message: 'Login successful',
      token,
      user
    });

  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// ─── GET CURRENT USER (protected) ───────────────────────────
const getMe = async (req, res) => {
  try {
    const [[user]] = await db.query(
      'SELECT id, name, email, phone, role, avatar, trust_score, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json({ user });
  } catch (err) {
    console.error('getMe error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { register, login, getMe };