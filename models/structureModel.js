/**
 * Created by NguyenNV on 12/08/2025.
 */
const mongoose = require('mongoose')
const Schema = require('./')
const ObjectId = mongoose.Schema.Types.ObjectId

const schema = Schema({
  code: String,
  subject: {
    type: ObjectId,
    ref: 'subject'
  },
  time: Number,
  advanceMode: Boolean,
  settings: Object,
  approved: Boolean,
  approvedU: {
    type: ObjectId,
    ref: 'user'
  },
  approvedD: Date
})

module.exports = mongoose.model('structure', schema)
