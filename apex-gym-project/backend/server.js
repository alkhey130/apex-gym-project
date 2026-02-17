import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import { initDatabase, runQuery, getOne, getAll, saveDatabase } from './database.js';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Initialize database first
await initDatabase();

// Middleware
app.use(cors());
app.use(express.json());

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(403).json({ error: 'Invalid token' });
  }
};

// ============ AUTH ROUTES ============

// Register
app.post('/api/auth/register',
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  body('firstName').notEmpty(),
  body('lastName').notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, firstName, lastName, phone } = req.body;

    try {
      // Check if user exists
      const existingUser = getOne('SELECT * FROM users WHERE email = ?', [email]);
      if (existingUser) {
        return res.status(400).json({ error: 'User already exists' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Insert user
      const result = runQuery(
        'INSERT INTO users (email, password, first_name, last_name, phone) VALUES (?, ?, ?, ?, ?)',
        [email, hashedPassword, firstName, lastName, phone || null]
      );

      // Generate token
      const token = jwt.sign(
        { id: result.lastInsertRowid, email },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.status(201).json({
        message: 'User created successfully',
        token,
        user: {
          id: result.lastInsertRowid,
          email,
          firstName,
          lastName
        }
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

// Login
app.post('/api/auth/login',
  body('email').isEmail(),
  body('password').notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    try {
      // Find user
      const user = getOne('SELECT * FROM users WHERE email = ?', [email]);
      if (!user) {
        return res.status(400).json({ error: 'Invalid credentials' });
      }

      // Check password
      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(400).json({ error: 'Invalid credentials' });
      }

      // Generate token
      const token = jwt.sign(
        { id: user.id, email: user.email },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.json({
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.first_name,
          lastName: user.last_name
        }
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

// Get current user
app.get('/api/auth/me', authenticateToken, (req, res) => {
  try {
    const user = getOne(
      'SELECT id, email, first_name, last_name, phone FROM users WHERE id = ?',
      [req.user.id]
    );
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      phone: user.phone
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ============ PROGRAMS ROUTES ============

// Get all programs
app.get('/api/programs', (req, res) => {
  try {
    const programs = getAll('SELECT * FROM programs');
    res.json(programs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get single program
app.get('/api/programs/:id', (req, res) => {
  try {
    const program = getOne('SELECT * FROM programs WHERE id = ?', [req.params.id]);
    if (!program) {
      return res.status(404).json({ error: 'Program not found' });
    }
    res.json(program);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ============ MEMBERSHIPS ROUTES ============

// Enroll in program
app.post('/api/memberships', authenticateToken, (req, res) => {
  const { programId, duration } = req.body;

  try {
    // Check if program exists
    const program = getOne('SELECT * FROM programs WHERE id = ?', [programId]);
    if (!program) {
      return res.status(404).json({ error: 'Program not found' });
    }

    // Calculate dates
    const startDate = new Date().toISOString().split('T')[0];
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + (duration || 3));
    const endDateStr = endDate.toISOString().split('T')[0];

    // Create membership
    const result = runQuery(
      'INSERT INTO memberships (user_id, program_id, start_date, end_date, status) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, programId, startDate, endDateStr, 'active']
    );

    res.status(201).json({
      message: 'Successfully enrolled in program',
      membershipId: result.lastInsertRowid
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's memberships
app.get('/api/memberships', authenticateToken, (req, res) => {
  try {
    const memberships = getAll(`
      SELECT m.*, p.name, p.description, p.category, p.difficulty
      FROM memberships m
      JOIN programs p ON m.program_id = p.id
      WHERE m.user_id = ?
      ORDER BY m.created_at DESC
    `, [req.user.id]);

    res.json(memberships);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ============ CONTACT ROUTES ============

// Submit contact form
app.post('/api/contact',
  body('name').notEmpty(),
  body('email').isEmail(),
  body('message').notEmpty(),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, phone, message } = req.body;

    try {
      const result = runQuery(
        'INSERT INTO contact_submissions (name, email, phone, message) VALUES (?, ?, ?, ?)',
        [name, email, phone || null, message]
      );

      res.status(201).json({
        message: 'Contact form submitted successfully',
        id: result.lastInsertRowid
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

// ============ STATS ROUTES ============

// Get gym stats
app.get('/api/stats', (req, res) => {
  try {
    const totalMembers = getOne('SELECT COUNT(*) as count FROM users');
    const activePrograms = getOne('SELECT COUNT(*) as count FROM programs');
    const activeMemberships = getOne('SELECT COUNT(*) as count FROM memberships WHERE status = "active"');

    const stats = {
      totalMembers: totalMembers.count,
      activePrograms: activePrograms.count,
      activeMemberships: activeMemberships.count
    };

    res.json(stats);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'APEX Gym API is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 APEX Gym API server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
});
