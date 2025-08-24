/**
 * Created by NguyenNV on 12/08/2025.
 */
const mongoose = require('mongoose')
const Schema = require('./')

const schema = Schema({
  code: {
    type: Number,
    index: true,
    unique: true
  },
  firstN: String,
  lastN: String,
  classN: String,
  fingers: []
})

module.exports = mongoose.model('student', schema)
