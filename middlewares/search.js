const moment = require('moment')
const ObjectId = require('mongoose').Types.ObjectId

module.exports = (req, res, next) => {
  if (req.method === 'GET' && req.query) {
    let q = JSON.parse(JSON.stringify(req.query))

    const ignoreKeys = ['page', 'limit', 'order', 'date_format']
    const booleanValue = [true, false, 'true', 'false']
    const dateFormat = q['date_format']

    let nq = {}
    for (let key in q) {
      if (key.endsWith('_start') || key.endsWith('_end')) { // daterange
        let originalKey = key.replace('_start', '').replace('_end', '')
        nq[originalKey] = nq[originalKey] || {}

        if (key.endsWith('_start')) {
          nq[originalKey]['$gte'] = moment(q[key], dateFormat)
        }
        if (key.endsWith('_end')) {
          nq[originalKey]['$lte'] = moment(q[key], dateFormat)
        }
      } else if (!ObjectId.isValid(q[key]) && ignoreKeys.indexOf(key) === -1) { // text
        if (booleanValue.indexOf(q[key]) === -1) {
          if (q[key]) {
            nq[key] = {
              $regex: q[key],
              $options: 'i'
            }
          }
        } else {
          nq[key] = q[key]
        }
      }
    }
    req.conditions = nq
  }
  next()
}
