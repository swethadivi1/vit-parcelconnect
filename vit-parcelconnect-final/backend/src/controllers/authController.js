const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
require('dotenv').config();

const SALT_ROUNDS = 10;

async function register(req, res, next) {
  try {
    const { full_name, vit_email, password, hostel_block, room_number, phone_number } = req.body;

    if (!full_name || !vit_email || !password || !hostel_block || !room_number || !phone_number) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    if (!vit_email.endsWith('@vitstudent.ac.in')) {
      return res.status(400).json({ error: 'Must register with a valid @vitstudent.ac.in email' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

    const result = await pool.query(
      `INSERT INTO users (full_name, vit_email, password_hash, hostel_block, room_number, phone_number)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING user_id, full_name, vit_email, hostel_block, room_number, phone_number, created_at`,
      [full_name, vit_email, password_hash, hostel_block, room_number, phone_number]
    );

    const user = result.rows[0];
    const token = jwt.sign(
      { user_id: user.user_id, vit_email: user.vit_email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(201).json({ message: 'Registration successful', user, token });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { vit_email, password } = req.body;

    if (!vit_email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const result = await pool.query('SELECT * FROM users WHERE vit_email = $1', [vit_email]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = result.rows[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { user_id: user.user_id, vit_email: user.vit_email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    delete user.password_hash;
    res.status(200).json({ message: 'Login successful', user, token });
  } catch (err) {
    next(err);
  }
}

async function adminLogin(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const result = await pool.query('SELECT * FROM admins WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const admin = result.rows[0];
    const match = await bcrypt.compare(password, admin.password_hash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { admin_id: admin.admin_id, email: admin.email, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(200).json({
      message: 'Admin login successful',
      admin: { admin_id: admin.admin_id, name: admin.name, email: admin.email },
      token,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, adminLogin };
