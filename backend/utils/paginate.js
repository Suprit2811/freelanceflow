const paginate = (page = 1, limit = 10) => {
  const p = Math.max(1, parseInt(page) || 1);
  const l = Math.min(50, Math.max(1, parseInt(limit) || 10));
  return { limit: l, offset: (p - 1) * l, page: p };
};

const paginatedResponse = (data, count, page, limit) => ({
  items: data,
  pagination: {
    total: count,
    page: parseInt(page),
    limit: parseInt(limit),
    totalPages: Math.ceil(count / limit),
    hasNext: page * limit < count,
    hasPrev: page > 1,
  },
});

module.exports = { paginate, paginatedResponse };
