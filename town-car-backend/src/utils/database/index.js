const prisma = require('./prisma');
const transaction = require('./transaction');
const queryBuilder = require('./queryBuilder');

module.exports = {
  prisma,
  ...transaction,
  ...queryBuilder,
};
