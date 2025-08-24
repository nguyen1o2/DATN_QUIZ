/**
 * Created by NguyenNV on 12/08/2025.
 */
const mongoose = require('mongoose')
const Schema = require('./')
const ObjectId = mongoose.Schema.Types.ObjectId

const schema = Schema({
  code: String,
  subject: { type: ObjectId, ref: 'subject' },
  structure: { type: ObjectId, ref: 'structure' },
  questions: [{ type: Object }]
})

module.exports = mongoose.model('exam', schema)
