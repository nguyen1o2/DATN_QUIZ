const mongoose = require('mongoose')
const Schema = require('./')
const ObjectId = mongoose.Schema.Types.ObjectId

const answer = Schema({
  content: Object,
  text: String,
  isRight: Boolean
})

const schema = Schema({
  content: Object,
  text: String,
  subject: { type: ObjectId, ref: 'subject' },
  chapter: ObjectId,
  level: Number,
  answers: [answer],
  numberofRight: Number,
  numberofWrong: Number,
  approved: Boolean,
  approvedU: {
    type: ObjectId,
    ref: 'user'
  },
  approvedD: Date
})

module.exports = mongoose.model('question', schema)
