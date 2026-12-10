const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Book Service API',
      version: '1.0.0',
      description: 'Сервис учета книг',
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            email: { type: 'string' },
            role: { type: 'string', enum: ['USER', 'ADMIN'] },
          },
        },
        Book: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            title: { type: 'string' },
            author: { type: 'string' },
            description: { type: 'string' },
            year: { type: 'integer' },
            genre: { type: 'string' },
            ownerId: { type: 'integer' },
          },
        },
        Review: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            text: { type: 'string' },
            rating: { type: 'integer' },
            userId: { type: 'integer' },
            bookId: { type: 'integer' },
          },
        },
      },
    },
  },
  apis: ['./book-service/src/routes/*.js'], 
};

module.exports = swaggerJsdoc(options);