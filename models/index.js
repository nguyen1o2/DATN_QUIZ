/**
 * Created by NguyenNV on 12/08/2025.
 */
const mongoose = require('mongoose')
const Schema = mongoose.Schema
const ObjectId = Schema.Types.ObjectId

module.exports = (definition, options) => {
  const schema = new Schema({
    ...definition,
    createdD: { type: Date, default: Date.now },
    updatedD: Date,
    createdU: {
      type: ObjectId,
      ref: 'user'
    },
    updatedU: {
      type: ObjectId,
      ref: 'user'
    }
  }, options)

  // schema.pre('validate', next => {
  //     console.log('validating')
  //     next()
  // })
  //
  // schema.pre('save', next => {
  //     console.log('saving')
  //     next()
  // })
  //
  // schema.pre('remove', next => {
  //     console.log('removing')
  //     next()
  // })
  //
  // schema.pre('init', next => {
  //     console.log('init')
  //     next()
  // })
  //
  // schema.pre('find', next => {
  //     console.log('finding')
  //     next()
  // })
  // schema.post('validate', (data, next) => {
  //     console.log(data)
  //     next()
  // })
  //
  // schema.post('save', (data, next) => {
  //     console.log(data)
  //     next()
  // })
  //
  // schema.post('remove', (data, next) => {
  //     console.log(data)
  //     next()
  // })
  //
  // schema.post('init', (data, next) => {
  //     console.log(data)
  //     next()
  // })
  //
  // schema.post('find', (data, next) => {
  //     console.log(data)
  //     next()
  // })

  return schema
}
