/**
 * Created by NguyenNV on 12/08/2025.
 */
const mongoose = require('mongoose')
const Schema = require('./')

const chapter = Schema({
  name: {
    type: String,
    required: [true, 'Tên chương không được bỏ trống'],
    maxLength: [255, 'Tên chương phải nhỏ hơn 255 ký tự'],
    trim: true
  }
})

const schema = Schema({
  code: {
    type: String,
    required: [true, 'Mã môn học không được bỏ trống'],
    maxLength: [10, 'Mã môn học phải nhỏ hơn 10 ký tự'],
    trim: true,
    unique: true
  },
  name: {
    type: String,
    required: [true, 'Tên môn học không được bỏ trống'],
    maxLength: [255, 'Tên môn học phải nhỏ hơn 255 ký tự'],
    trim: true
  },
  credits: {
    type: Number,
    required: [true, 'Số tín chỉ không được bỏ trống'],
    min: [1, 'Số tín chỉ nằm trong khoảng 1 - 10'],
    max: [10, 'Số tín chỉ nằm trong khoảng 1 - 10']
  },
  chapters: {
    type: [chapter],
    validate: {
      validator: v => v.length,
      message: _ => 'Tối thiểu phải có 1 chương môn học'
    }
  }
})

module.exports = mongoose.model('subject', schema)
