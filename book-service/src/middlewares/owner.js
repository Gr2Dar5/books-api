const db = require('../config/db');

module.exports = async function checkOwner(req, res, next) {
  try {
    const book = await db.orm.public.Book.first({ id: Number(req.params.id) });
    
    if (!book) {
      return res.status(404).json({ message: 'Not found' });
    }
    
    if (book.ownerId !== req.user.userId && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Forbidden: not owner' });
    }
    
    req.book = book;
    next();
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};