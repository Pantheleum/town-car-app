const { prisma } = require('../config/database');

/**
 * Pagination utility for consistent pagination across all endpoints
 */
class Pagination {
  /**
   * Paginate Prisma query results
   * @param {Object} model - Prisma model
   * @param {Object} options - Pagination options
   * @param {Number} options.page - Current page number (default: 1)
   * @param {Number} options.limit - Items per page (default: 10, max: 100)
   * @param {Object} options.where - Prisma where clause
   * @param {Object} options.include - Prisma include clause
   * @param {Object} options.select - Prisma select clause
   * @param {Object} options.orderBy - Prisma orderBy clause
   * @returns {Object} Paginated results with metadata
   */
  static async paginate(model, options = {}) {
    const {
      page = 1,
      limit = 10,
      where = {},
      include,
      select,
      orderBy = { createdAt: 'desc' },
    } = options;

    // Validate and sanitize pagination parameters
    const currentPage = Math.max(1, parseInt(page));
    const pageSize = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (currentPage - 1) * pageSize;

    // Build query options
    const queryOptions = {
      where,
      orderBy,
      skip,
      take: pageSize,
    };

    if (include) queryOptions.include = include;
    if (select) queryOptions.select = select;

    // Execute queries in parallel
    const [data, total] = await Promise.all([
      prisma[model].findMany(queryOptions),
      prisma[model].count({ where }),
    ]);

    return {
      data,
      pagination: this.getPaginationMeta(total, currentPage, pageSize),
    };
  }

  /**
   * Get pagination metadata
   * @param {Number} total - Total number of items
   * @param {Number} page - Current page
   * @param {Number} limit - Items per page
   * @returns {Object} Pagination metadata
   */
  static getPaginationMeta(total, page, limit) {
    const totalPages = Math.ceil(total / limit);
    const hasMore = page < totalPages;
    const hasPrevious = page > 1;

    return {
      page: parseInt(page),
      limit: parseInt(limit),
      total: parseInt(total),
      totalPages,
      hasMore,
      hasPrevious,
      nextPage: hasMore ? page + 1 : null,
      previousPage: hasPrevious ? page - 1 : null,
    };
  }

  /**
   * Extract pagination params from request query
   * @param {Object} query - Express request query object
   * @returns {Object} Pagination parameters
   */
  static getParams(query) {
    return {
      page: parseInt(query.page) || 1,
      limit: parseInt(query.limit) || 10,
    };
  }
}

module.exports = Pagination;
