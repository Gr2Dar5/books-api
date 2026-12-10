const db = require('../config/db');

exports.listByBook = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const bookId = Number(req.params.bookId);

    const [items, total] = await Promise.all([
      db.orm.public.Review.where({ bookId }).skip(skip).take(limit).orderBy({ createdAt: 'desc' }).all(),
      db.orm.public.Review.where({ bookId }).count(),
    ]);

    res.json({ data: items, page, limit, total, totalPages: Math.ceil(total / limit) });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { text, rating } = req.body;
    if (!text || !rating) return res.status(400).json({ message: 'text and rating required' });

    const review = await db.orm.public.Review.create({
      text,
      rating: Number(rating),
      userId: req.user.userId,
      bookId: Number(req.params.bookId),
    });
    res.status(201).json(review);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.update = async (req, res) => {
  try {
    const review = await db.orm.public.Review.first({ id: Number(req.params.id) });
    if (!review) return res.status(404).json({ message: 'Not found' });
    if (review.userId !== req.user.userId && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Forbidden: not owner' });
    }
    
    const updated = await db.orm.public.Review.update({
      id: review.id,
      text: req.body.text,
      rating: req.body.rating,
    });
    res.json(updated);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const review = await db.orm.public.Review.first({ id: Number(req.params.id) });
    if (!review) return res.status(404).json({ message: 'Not found' });
    if (review.userId !== req.user.userId && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Forbidden: not owner' });
    }
    
    await db.orm.public.Review.delete({ id: review.id });
    res.status(204).send();
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};