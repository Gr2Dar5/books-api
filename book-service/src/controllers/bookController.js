const db = require('../config/db');

exports.list = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const where = {};
    if (req.query.search) {
      where.title = { contains: req.query.search };
    }
    if (req.query.genre) where.genre = { equals: req.query.genre };
    if (req.query.author) where.author = { contains: req.query.author };

    const [items, aggregateResult] = await Promise.all([
      db.orm.public.Book.where(where).orderBy((b) => b.createdAt.desc()).offset(skip).limit(limit).all(),
      db.orm.public.Book.where(where).aggregate((agg) => ({ total: agg.count() })),
    ]);

    const total = Number(aggregateResult.total);

    res.json({ data: items, page, limit, total, totalPages: Math.ceil(total / limit) });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    const book = await db.orm.public.Book.first({ id: Number(req.params.id) }).include({ reviews: true });
    if (!book) return res.status(404).json({ message: 'Not found' });
    res.json(book);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { title, author, description, year, genre } = req.body;
    if (!title || !author) return res.status(400).json({ message: 'title and author required' });

    const book = await db.orm.public.Book.create({ 
      title, 
      author, 
      description, 
      year, 
      genre, 
      ownerId: req.user.userId 
    });
    res.status(201).json(book);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { title, author, description, year, genre } = req.body;
    const book = await db.orm.public.Book.update({ 
      id: Number(req.params.id), 
      title, 
      author, 
      description, 
      year, 
      genre 
    });
    res.json(book);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.remove = async (req, res) => {
  try {
    await db.orm.public.Book.where({ id: Number(req.params.id) }).delete();
    res.status(204).send();
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};