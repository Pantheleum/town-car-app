const prisma = require('./prisma');

/**
 * Build paginated query with sorting and filtering
 * @param {string} model - Model name
 * @param {Object} options - Query options
 * @returns {Promise} Paginated results with metadata
 *
 * @example
 * const result = await paginatedQuery('appointment', {
 *   page: 1,
 *   limit: 10,
 *   where: { status: 'PENDING' },
 *   orderBy: { scheduledAt: 'desc' },
 *   include: { customer: true, vehicle: true }
 * });
 */
async function paginatedQuery(model, options = {}) {
  const {
    page = 1,
    limit = 10,
    where = {},
    orderBy = { createdAt: 'desc' },
    include = {},
    select = undefined,
  } = options;

  const skip = (page - 1) * limit;
  const take = parseInt(limit);

  try {
    const [data, total] = await Promise.all([
      prisma[model].findMany({
        where,
        orderBy,
        include,
        select,
        skip,
        take,
      }),
      prisma[model].count({ where }),
    ]);

    return {
      data,
      metadata: {
        total,
        page: parseInt(page),
        limit: take,
        totalPages: Math.ceil(total / take),
        hasNext: page * take < total,
        hasPrevious: page > 1,
      },
    };
  } catch (error) {
    console.error(`Paginated query failed for ${model}:`, error);
    throw error;
  }
}

/**
 * Search across multiple fields with OR conditions
 * @param {string} model - Model name
 * @param {string} searchTerm - Search term
 * @param {Array} searchFields - Fields to search in
 * @param {Object} additionalFilters - Additional where conditions
 * @returns {Promise} Search results
 *
 * @example
 * const results = await searchRecords('user', 'john', ['firstName', 'lastName', 'email']);
 */
async function searchRecords(model, searchTerm, searchFields, additionalFilters = {}) {
  try {
    const orConditions = searchFields.map(field => ({
      [field]: {
        contains: searchTerm,
        mode: 'insensitive',
      },
    }));

    return await prisma[model].findMany({
      where: {
        AND: [
          { OR: orConditions },
          additionalFilters,
        ],
      },
    });
  } catch (error) {
    console.error(`Search failed for ${model}:`, error);
    throw error;
  }
}

/**
 * Get records with related data (deep include)
 * @param {string} model - Model name
 * @param {string} id - Record ID
 * @param {Object} includeConfig - Include configuration
 * @returns {Promise} Record with related data
 *
 * @example
 * const appointment = await getWithRelations('appointment', 'apt-id', {
 *   customer: true,
 *   vehicle: { include: { make: true, model: true } },
 *   services: { include: { service: true } }
 * });
 */
async function getWithRelations(model, id, includeConfig) {
  try {
    return await prisma[model].findUnique({
      where: { id },
      include: includeConfig,
    });
  } catch (error) {
    console.error(`Get with relations failed for ${model}:`, error);
    throw error;
  }
}

/**
 * Aggregate data (count, sum, avg, min, max)
 * @param {string} model - Model name
 * @param {Object} options - Aggregation options
 * @returns {Promise} Aggregated results
 *
 * @example
 * const stats = await aggregateData('payment', {
 *   where: { status: 'COMPLETED' },
 *   _sum: { totalAmount: true },
 *   _avg: { totalAmount: true },
 *   _count: true
 * });
 */
async function aggregateData(model, options = {}) {
  try {
    return await prisma[model].aggregate(options);
  } catch (error) {
    console.error(`Aggregation failed for ${model}:`, error);
    throw error;
  }
}

/**
 * Group by with aggregations
 * @param {string} model - Model name
 * @param {Object} options - GroupBy options
 * @returns {Promise} Grouped results
 *
 * @example
 * const groupedStats = await groupBy('appointment', {
 *   by: ['status'],
 *   _count: { _all: true },
 *   _sum: { actualCost: true },
 *   where: { deletedAt: null }
 * });
 */
async function groupBy(model, options = {}) {
  try {
    return await prisma[model].groupBy(options);
  } catch (error) {
    console.error(`GroupBy failed for ${model}:`, error);
    throw error;
  }
}

/**
 * Upsert - Create if doesn't exist, update if exists
 * @param {string} model - Model name
 * @param {Object} where - Unique identifier
 * @param {Object} create - Data for creation
 * @param {Object} update - Data for update
 * @returns {Promise} Created or updated record
 *
 * @example
 * const user = await upsertRecord('user',
 *   { email: 'test@example.com' },
 *   { email: 'test@example.com', firstName: 'Test', ... },
 *   { firstName: 'Updated Test' }
 * );
 */
async function upsertRecord(model, where, create, update) {
  try {
    return await prisma[model].upsert({
      where,
      create,
      update,
    });
  } catch (error) {
    console.error(`Upsert failed for ${model}:`, error);
    throw error;
  }
}

/**
 * Execute raw SQL query (use with caution)
 * @param {string} query - SQL query
 * @param {Array} params - Query parameters
 * @returns {Promise} Query results
 *
 * @example
 * const results = await executeRawQuery(
 *   'SELECT * FROM users WHERE email = $1',
 *   ['test@example.com']
 * );
 */
async function executeRawQuery(query, params = []) {
  try {
    return await prisma.$queryRawUnsafe(query, ...params);
  } catch (error) {
    console.error('Raw query failed:', error);
    throw error;
  }
}

/**
 * Get records created within a date range
 * @param {string} model - Model name
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @param {Object} additionalFilters - Additional filters
 * @returns {Promise} Records within date range
 *
 * @example
 * const appointments = await getRecordsByDateRange(
 *   'appointment',
 *   new Date('2025-01-01'),
 *   new Date('2025-12-31'),
 *   { status: 'COMPLETED' }
 * );
 */
async function getRecordsByDateRange(model, startDate, endDate, additionalFilters = {}) {
  try {
    return await prisma[model].findMany({
      where: {
        ...additionalFilters,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  } catch (error) {
    console.error(`Date range query failed for ${model}:`, error);
    throw error;
  }
}

/**
 * Check if record exists
 * @param {string} model - Model name
 * @param {Object} where - Where condition
 * @returns {Promise<boolean>} True if exists, false otherwise
 *
 * @example
 * const exists = await recordExists('user', { email: 'test@example.com' });
 */
async function recordExists(model, where) {
  try {
    const count = await prisma[model].count({ where });
    return count > 0;
  } catch (error) {
    console.error(`Exists check failed for ${model}:`, error);
    throw error;
  }
}

module.exports = {
  paginatedQuery,
  searchRecords,
  getWithRelations,
  aggregateData,
  groupBy,
  upsertRecord,
  executeRawQuery,
  getRecordsByDateRange,
  recordExists,
};
