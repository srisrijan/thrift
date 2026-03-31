const bcrypt = require('bcrypt');
const User = require('../models/User');

const ALLOWED_ROLES = new Set(['buyer', 'seller']);

async function register(req, res) {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Name, email, password, and role are required.' });
    }

    if (!ALLOWED_ROLES.has(role)) {
      return res.status(400).json({ message: 'Role must be buyer or seller.' });
    }

    const existing = await User.findByEmail(email);
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userId = await User.create({ name, email, passwordHash, role });
    const user = await User.findById(userId);

    req.session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    return res.status(201).json({ message: 'Registration successful.', user: req.session.user });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to register user.', details: error.message });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    req.session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    return res.json({ message: 'Login successful.', token: req.session.id, user: req.session.user });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to login.', details: error.message });
  }
}

function logout(req, res) {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to logout.' });
    }

    res.clearCookie('connect.sid');
    return res.json({ message: 'Logged out successfully.' });
  });
}

function me(req, res) {
  if (!req.session.user) {
    return res.status(401).json({ message: 'Not authenticated.' });
  }

  return res.json({ user: req.session.user });
}

module.exports = {
  register,
  login,
  logout,
  me
};
