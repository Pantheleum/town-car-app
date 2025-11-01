const prisma = require('./prisma');

/**
 * Execute operations within a database transaction
 * @param {Function} callback - Async function that receives the transaction client
 * @returns {Promise} Result of the transaction
 *
 * @example
 * await executeTransaction(async (tx) => {
 *   const user = await tx.user.create({ data: { ... } });
 *   const customer = await tx.customer.create({ data: { userId: user.id, ... } });
 *   return { user, customer };
 * });
 */
async function executeTransaction(callback) {
  try {
    return await prisma.$transaction(callback);
  } catch (error) {
    console.error('Transaction failed:', error);
    throw error;
  }
}

/**
 * Execute operations within a transaction with timeout
 * @param {Function} callback - Async function that receives the transaction client
 * @param {number} timeout - Timeout in milliseconds (default: 5000)
 * @returns {Promise} Result of the transaction
 */
async function executeTransactionWithTimeout(callback, timeout = 5000) {
  try {
    return await prisma.$transaction(callback, {
      maxWait: timeout,
      timeout: timeout,
    });
  } catch (error) {
    console.error('Transaction failed:', error);
    throw error;
  }
}

/**
 * Batch create records with transaction support
 * @param {string} model - Model name (e.g., 'user', 'vehicle')
 * @param {Array} data - Array of objects to create
 * @returns {Promise} Created records count
 *
 * @example
 * await batchCreate('service', [
 *   { name: 'Oil Change', category: 'OIL_CHANGE', ... },
 *   { name: 'Brake Service', category: 'BRAKE_SERVICE', ... }
 * ]);
 */
async function batchCreate(model, data) {
  try {
    return await prisma[model].createMany({
      data,
      skipDuplicates: true,
    });
  } catch (error) {
    console.error(`Batch create failed for ${model}:`, error);
    throw error;
  }
}

/**
 * Batch update records with transaction support
 * @param {string} model - Model name
 * @param {Array} updates - Array of {where, data} objects
 * @returns {Promise} Array of updated records
 *
 * @example
 * await batchUpdate('appointment', [
 *   { where: { id: '1' }, data: { status: 'COMPLETED' } },
 *   { where: { id: '2' }, data: { status: 'CANCELLED' } }
 * ]);
 */
async function batchUpdate(model, updates) {
  try {
    return await prisma.$transaction(
      updates.map(({ where, data }) => prisma[model].update({ where, data }))
    );
  } catch (error) {
    console.error(`Batch update failed for ${model}:`, error);
    throw error;
  }
}

/**
 * Batch delete records with transaction support
 * @param {string} model - Model name
 * @param {Array} ids - Array of record IDs to delete
 * @returns {Promise} Delete result
 *
 * @example
 * await batchDelete('notification', ['id1', 'id2', 'id3']);
 */
async function batchDelete(model, ids) {
  try {
    return await prisma[model].deleteMany({
      where: {
        id: {
          in: ids,
        },
      },
    });
  } catch (error) {
    console.error(`Batch delete failed for ${model}:`, error);
    throw error;
  }
}

/**
 * Soft delete a record by setting deletedAt timestamp
 * @param {string} model - Model name
 * @param {string} id - Record ID
 * @returns {Promise} Updated record
 *
 * @example
 * await softDelete('vehicle', 'vehicle-id-123');
 */
async function softDelete(model, id) {
  try {
    return await prisma[model].update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  } catch (error) {
    console.error(`Soft delete failed for ${model}:`, error);
    throw error;
  }
}

/**
 * Restore a soft-deleted record
 * @param {string} model - Model name
 * @param {string} id - Record ID
 * @returns {Promise} Updated record
 *
 * @example
 * await restoreSoftDeleted('vehicle', 'vehicle-id-123');
 */
async function restoreSoftDeleted(model, id) {
  try {
    return await prisma[model].update({
      where: { id },
      data: { deletedAt: null },
    });
  } catch (error) {
    console.error(`Restore failed for ${model}:`, error);
    throw error;
  }
}

module.exports = {
  executeTransaction,
  executeTransactionWithTimeout,
  batchCreate,
  batchUpdate,
  batchDelete,
  softDelete,
  restoreSoftDeleted,
};
