const router = require('express').Router();
const c = require('../controllers/reviewController');
const auth = require('../middlewares/auth');

/**
 * @openapi
 * /api/books/{bookId}/reviews:
 *   get:
 *     summary: Отзывы книги
 *     tags: [Reviews]
 *     parameters:
 *       - in: path
 *         name: bookId
 *         required: true
 *         schema: { type: integer }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200: { description: OK }
 */
router.get('/books/:bookId/reviews', c.listByBook);

/**
 * @openapi
 * /api/books/{bookId}/reviews:
 *   post:
 *     summary: Создать отзыв
 *     tags: [Reviews]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: bookId
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [text, rating]
 *             properties:
 *               text: { type: string }
 *               rating: { type: integer }
 *     responses:
 *       201: { description: Created }
 */
router.post('/books/:bookId/reviews', auth, c.create);

/**
 * @openapi
 * /api/reviews/{id}:
 *   put:
 *     summary: Обновить отзыв
 *     tags: [Reviews]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: OK }
 */
router.put('/reviews/:id', auth, c.update);

/**
 * @openapi
 * /api/reviews/{id}:
 *   delete:
 *     summary: Удалить отзыв
 *     tags: [Reviews]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       204: { description: Deleted }
 */
router.delete('/reviews/:id', auth, c.remove);

module.exports = router;