/**
 * Created by NguyenNV on 12/08/2025.
 */
const mongoose = require('mongoose')
const Schema = require('./')

const schema = Schema({
  name: {
    type: String,
    required: [true, 'Tên quyền không được bỏ trống'],
    maxLength: [255, 'Tên quyền phải nhỏ hơn 255 ký tự'],
    trim: true,
    unique: true
  },
  features: {
    type: [String],
    validate: {
      validator: v => v.length,
      message: _ => 'Tối thiểu phải chọn 1 chức năng'
    }
  }
})

module.exports = mongoose.model('role', schema)
