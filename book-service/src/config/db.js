const postgres = require('@prisma/orm-postgres/runtime').default;
const contractJson = require('../prisma/contract.json');

const db = postgres({
  contract: contractJson,
  url: process.env.DATABASE_URL,
});

module.exports = db;