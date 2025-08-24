/**
 * Created by NguyenNV on 12/19/2024.
 */
module.exports = (req, res, next) => {
  if (req.method === 'GET' && req.query) {
    let q = req.query

    let { page, limit, order } = q
    delete req.query['page']
    delete req.query['limit']
    delete req.query['order']

    try {
      if (order === JSON.stringify({})) {
        order = null
      } else {
        order = JSON.parse(order)
      }
    } catch (e) {
      order = null
    }

    let pagination = {
      page: parseInt(page || 1) - 1,
      limit: parseInt(limit || 10),
      order: order || { createdD: -1 }
    }
    req.pagination = {
      ...pagination,
      skip: pagination.page * pagination.limit
    }
  }
  next()
}
