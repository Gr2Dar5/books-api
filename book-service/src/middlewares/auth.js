const { verifyAccess } = require('../utils/jwt');

module.exports = function auth(req, res, next) {
  const header = req.headers.authorization;
  
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' });
  }

  const token = header.split(' ')[1];
  
  try {
    const decoded = verifyAccess(token);
    
    req.user = { userId: decoded.userId, role: decoded.role };
    
    next(); // Пропускаем запрос дальше
  } catch (e) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};