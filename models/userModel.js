/**
 * Created by NguyenNV on 12/08/2025.
 */
const mongoose = require('mongoose')
const Schema = require('./')
const ObjectId = mongoose.Schema.Types.ObjectId

const schema = Schema({
  email: {
    type: String,
    required: [true, 'Email không được bỏ trống'],
    maxLength: [255, 'Email phải nhỏ hơn 255 ký tự'],
    trim: true,
    unique: true,
    validate: {
      validator: v => /^([\w-\.]+@([\w-]+\.)+[\w-]{2,4})?$/.test(v),
      message: _ => 'Định dạng email không chính xác'
    }
  },
  password: {
    type: String,
    required: [true, 'Mật khẩu không được bỏ trống'],
    select: false
  },
  firstN: {
    type: String,
    required: [true, 'Họ đệm không được bỏ trống'],
    maxLength: [21, 'Họ đệm phải nhỏ hơn 21 ký tự'],
    trim: true
  },
  lastN: {
    type: String,
    required: [function () { return !this.isAdmin }, 'Tên không được bỏ trống'],
    maxLength: [10, 'Tên phải nhỏ hơn 10 ký tự'],
    trim: true
  },
  department: {
    type: ObjectId,
    ref: 'department',
    required: [function () { return !this.isAdmin }, 'Bộ môn không được bỏ trống']
  },
  roles: [{
    type: ObjectId,
    ref: 'role',
    validate: {
      validator: v => v.length,
      message: _ => 'Tối thiểu phải có 1 quyền'
    }
  }],
  subjects: [{
    type: ObjectId,
    ref: 'subject',
    validate: {
      validator: v => v.length,
      message: _ => 'Tối thiểu phải có 1 môn học'
    }
  }],
  active: { type: Boolean, default: false },
  lastLogin: Date,
  lastLogout: Date,
  logs: [{ type: String }],
  isAdmin: { type: Boolean, default: false }
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
})

schema.virtual('name').get(function () {
  return `${this.firstN}${this.lastN ? ' ' + this.lastN : ''}`
})

module.exports = mongoose.model('user', schema)
