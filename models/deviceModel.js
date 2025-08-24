/**
 * Created by NguyenNV on 12/08/2025.
 */
const mongoose = require('mongoose')
const Schema = require('./')

const schema = Schema({
  socketId: String,
  hostIp: String,
  hostMac: String,
  hostName: String,
  room: String,
  ip: String,
  mac: {
    type: String,
    unique: true,
    index: true
  },
  name: String,
  available: Boolean, // Receive from teacher client
  live: Boolean // Receive from student client
})

module.exports = mongoose.model('device', schema)
