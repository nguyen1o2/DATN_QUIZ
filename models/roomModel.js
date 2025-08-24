/**
 * Created by NguyenNV on 12/08/2025.
 */
const mongoose = require('mongoose')
const Schema = require('./')
const ObjectId = mongoose.Schema.Types.ObjectId

const schema = Schema({
  socketId: String,
  teacher: {
    ip: String,
    mac: String,
    name: String,
    live: Boolean
  },
  students: [{ type: ObjectId, ref: 'device' }]
})

module.exports = mongoose.model('room', schema)
