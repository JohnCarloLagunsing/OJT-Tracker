import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { body, param, validationResult } from 'express-validator';
import jwt from 'jsonwebtoken';
import signupRoute from './signup.js';

const router = express.Router();

// Security middleware
router.use(helmet()); // Sets various HTTP headers
router.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10, // stricter limit for user creation
  message: 'Too many account creation attempts, please try again later.',
});

router.use(limiter);

// JWT Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Input validation middleware
const validateUser = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Name must be 2-50 characters and contain only letters and spaces'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Must be a valid email address'),
];

const validateUserId = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('User ID must be a positive integer'),
];

// Error handling middleware for validation
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      error: 'Validation failed', 
      details: errors.array() 
    });
  }
  next();
};

// Data sanitization helper
const sanitizeUser = (user) => {
  const { password, ...sanitizedUser } = user;
  return sanitizedUser;
};

router.use('/signup', signupRoute);

// Health check endpoint (public)
router.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Server is running!',
    timestamp: new Date().toISOString()
  });
});

// Protected Users endpoints
router.get('/users', authenticateToken, (req, res) => {
  try {
    // Mock data - replace with your actual data source
    const users = [
      { id: 1, name: 'John Doe', email: 'john@example.com' },
      { id: 2, name: 'Jane Smith', email: 'jane@example.com' },
      { id: 3, name: 'Bob Johnson', email: 'bob@example.com' }
    ];
    
    // Sanitize user data before sending
    const sanitizedUsers = users.map(sanitizeUser);
    res.json(sanitizedUsers);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/users', 
  strictLimiter, 
  authenticateToken, 
  validateUser, 
  handleValidationErrors,
  (req, res) => {
    try {
      const { name, email } = req.body;
      
      // Mock user creation - replace with your actual database logic
      const newUser = {
        id: Date.now(),
        name: name.trim(),
        email: email.toLowerCase(),
        createdAt: new Date().toISOString(),
        createdBy: req.user.id // Track who created the user
      };
      
      const sanitizedUser = sanitizeUser(newUser);
      res.status(201).json(sanitizedUser);
    } catch (error) {
      res.status(500).json({ error: 'Failed to create user' });
    }
  }
);

// Get specific user endpoint
router.get('/users/:id', 
  authenticateToken,
  validateUserId,
  handleValidationErrors,
  (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      
      // Mock data - replace with your actual database query
      const user = { id: userId, name: 'John Doe', email: 'john@example.com' };
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      const sanitizedUser = sanitizeUser(user);
      res.json(sanitizedUser);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch user' });
    }
  }
);

// Error handling middleware (should be last)
router.use((error, req, res, next) => {
  console.error('API Error:', error);
  res.status(500).json({ 
    error: 'Something went wrong!',
    ...(process.env.NODE_ENV === 'development' && { details: error.message })
  });
});

export default router;