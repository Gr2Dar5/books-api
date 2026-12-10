const router = require('express').Router();
const c = require('../controllers/bookController');
const auth = require('../middlewares/auth');
const checkOwner = require('../middlewares/owner');

/**
 * @openapi
 * /api/books:
 *   get:
 *     summary: Список книг с фильтрацией и пагинацией
 *     tags: [Books]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: genre
 *         schema: { type: string }
 *     responses:
 *       200: { description: OK }
 */
router.get('/', c.list);

/**
 * @openapi
 * /api/books/{id}:
 *   get:
 *     summary: Получить книгу по id
 *     tags: [Books]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: OK }
 *       404: { description: Not found }
 */
router.get('/:id', c.getOne);

/**
 * @openapi
 * /api/books:
 *   post:
 *     summary: Создать книгу
 *     tags: [Books]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, author]
 *             properties:
 *               title: { type: string }
 *               author: { type: string }
 *               description: { type: string }
 *               year: { type: integer }
 *               genre: { type: string }
 *     responses:
 *       201: { description: Created }
 *       401: { description: Unauthorized }
 */
router.post('/', auth, c.create);

/**
 * @openapi
 * /api/books/{id}:
 *   put:
 *     summary: Обновить книгу (owner или admin)
 *     tags: [Books]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: OK }
 *       403: { description: Forbidden }
 */
router.put('/:id', auth, checkOwner, c.update);

/**
 * @openapi
 * /api/books/{id}:
 *   delete:
 *     summary: Удалить книгу (owner или admin)
 *     tags: [Books]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       204: { description: Deleted }
 *       403: { description: Forbidden }
 */
router.delete('/:id', auth, checkOwner, c.remove);

module.exports = router;