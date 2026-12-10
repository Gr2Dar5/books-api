const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { signAccess, signRefresh, verifyRefresh } = require('../utils/jwt');

exports.register = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'email and password required' });

    const existing = await db.orm.public.User.where({ email }).first();
    if (existing) return res.status(409).json({ message: 'User already exists' });

    const hash = await bcrypt.hash(password, 10);
    const user = await db.orm.public.User.create({ email, password: hash });

    res.status(201).json({ id: user.id, email: user.email, role: user.role });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const userResult = await db.orm.public.User.where({ email }).first();
    
    const user = Array.isArray(userResult) ? userResult[0] : userResult;
    
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const userPassword = user.password || user.Password;
    if (!userPassword) {
      return res.status(500).json({ message: 'Password field not found in user object' });
    }

    const ok = await bcrypt.compare(password, userPassword);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const accessToken = signAccess({ userId: user.id, role: user.role });
    const refreshToken = signRefresh({ userId: user.id });

    res.json({ accessToken, refreshToken });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ message: 'refreshToken required' });
    
    const decoded = verifyRefresh(refreshToken);
    const userResult = await db.orm.public.User.first({ id: decoded.userId });
    const user = Array.isArray(userResult) ? userResult[0] : userResult;
    
    if (!user) return res.status(401).json({ message: 'Invalid refresh token' });

    const accessToken = signAccess({ userId: user.id, role: user.role });
    res.json({ accessToken });
  } catch (e) {
    res.status(401).json({ message: 'Invalid refresh token' });
  }
};