/**
 * Created by NguyenNV on 12/08/2025.
 */
const mongoose = require('mongoose')
const Schema = require('./')

const schema = Schema({
  group: String,
  subject: Object,
  examD: Date,
  semester: Number,
  schoolYear: String,
  exam: Object,
  examRoom: String,
  teachers: Array,
  students: Array,
  state: { type: Number, enum: __utils.object(__CONSTANT.EXAMSTATE).toArray('_id'), default: __CONSTANT.EXAMSTATE.WAIT._id },
  startedD: Date,
  socketRoom: String
})

module.exports = mongoose.model('session', schema)
