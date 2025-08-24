const baseService = require('./')
const ExamModel = require('../models/examModel')
const SubjectModel = require('../models/subjectModel')
const QuestionModel = require('../models/questionModel')

class statisticService extends baseService {
  getSubjects (req) {
    return new Promise((resolve, reject) => {
      let conditions = this.checkViewAllRole(req.user, req.conditions, __CONSTANT.ROLES.VIEW_ALL_SUBJECT)
      SubjectModel.find(conditions).sort(req.pagination.order).lean().exec((err, data) => {
        if (err) {
          reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
        } else {
          resolve(data)
        }
      })
    })
  }

  getSubject (req) {
    return new Promise((resolve, reject) => {
      SubjectModel.findOne({ _id: req.params.id, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_SUBJECT) }).lean().exec((err, data) => {
        if (err) {
          reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
        } else if (!data) {
          reject({ status: __CONSTANT.STATUS_CODE.NOTFOUND })
        } else {
          ExamModel.find({ subject: data._id, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_EXAM) }).populate('structure').exec((err, exams) => {
            if (err) {
              reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
            } else {
              QuestionModel.find({ subject: data._id, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_QUESTION) }).lean().exec((err, questions) => {
                if (err) {
                  reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
                } else {
                  data.exams = exams
                  data.questions = questions.map(item => {
                    let chapterIndex = data.chapters.findIndex(chapter => chapter._id.equals(item.chapter))
                    item.chapter = {
                      ...data.chapters[chapterIndex],
                      index: chapterIndex
                    }
                    item.level = __utils.object(__CONSTANT.LEVELS).findById(item.level)
                    return item
                  })
                  resolve(data)
                }
              })
            }
          })
        }
      })
    })
  }
}

module.exports = statisticService
