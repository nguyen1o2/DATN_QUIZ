const baseService = require('./')
const QuestionModel = require('../models/questionModel')
const SubjectModel = require('../models/subjectModel')

class questionService extends baseService {
  get (req) {
    return new Promise((resolve, reject) => {
      let { subject, chapter } = req.query
      delete req.query['subject']
      delete req.query['chapter']

      let subjectQuery = {}
      if (subject || chapter) {
        if (subject) {
          subjectQuery['name'] = subject
        }

        if (chapter) {
          subjectQuery['chapters.name'] = chapter
        }
      }

      SubjectModel.find({ ...subjectQuery, ...this.checkViewAllRole(req.user, req.conditions, __CONSTANT.ROLES.VIEW_ALL_SUBJECT) }).exec((err, data) => {
        if (err) {
          reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
        } else {
          let subjects = data.map(d => d._id)

          let query = {
            ...req.query,
            subject: { $in: subjects }
          }

          QuestionModel.find({ ...query, ...this.checkViewAllRole(req.user, req.conditions, __CONSTANT.ROLES.VIEW_ALL_QUESTION) }).sort(req.pagination.order).skip(req.pagination.skip).limit(req.pagination.limit).populate('updatedU', 'email').populate('createdU', 'email').populate('subject').lean().exec((err, data) => {
            if (err) {
              reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
            } else {
              data = data.map(item => {
                item.chapter = item.subject.chapters.find(chapter => chapter._id.equals(item.chapter))
                item.level = __utils.object(__CONSTANT.LEVELS).findById(item.level)
                return item
              })
              QuestionModel.countDocuments({ ...query, ...this.checkViewAllRole(req.user, req.conditions, __CONSTANT.ROLES.VIEW_ALL_QUESTION) }).exec((err, total) => {
                if (err) {
                  reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
                } else {
                  resolve(__utils.pagination(data, total, req.pagination))
                }
              })
            }
          })
        }
      })
    })
  }

  add (req) {
    return new Promise((resolve, reject) => {
      if (req.body) {
        let model = new QuestionModel(req.body)
        model.createdU = req.user._id
        model.save(err => {
          if (err) {
            reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err })
          } else {
            resolve({ message: 'Thêm câu hỏi thành công.' })
          }
        })
      } else {
        reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST })
      }
    })
  }

  save (req) {
    return new Promise((resolve, reject) => {
      const id = req.params.id
      if (id && req.body) {
        QuestionModel.findOne({ _id: id, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_QUESTION) }).exec((err, data) => {
          if (err) {
            reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
          } else if (!data) {
            reject({ status: __CONSTANT.STATUS_CODE.NOTFOUND })
          } else {
            req.body.updatedD = new Date()
            req.body.updatedU = req.user._id
            req.body.approved = false
            req.body.approvedU = undefined
            req.body.approvedD = undefined
            data.set(req.body)
            data.save(err => {
              if (err) {
                reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err })
              } else {
                resolve({ message: 'Cập nhật câu hỏi thành công.' })
              }
            })
          }
        })
      } else {
        reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST })
      }
    })
  }

  approve (req) {
    return new Promise((resolve, reject) => {
      const id = req.params.id
      if (id && req.body) {
        QuestionModel.findOne({ _id: id, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_QUESTION) }).exec((err, data) => {
          if (err) {
            reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
          } else {
            req.body.updatedD = new Date()
            data.approved = !!req.body.approved
            data.approvedU = req.user._id
            data.approvedD = new Date()
            data.save(err => {
              if (err) {
                reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err })
              } else {
                resolve({ message: data.approved ? 'Duyệt câu hỏi thành công.' : 'Bỏ duyệt câu hỏi thành công.' })
              }
            })
          }
        })
      } else {
        reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST })
      }
    })
  }

  del (req) {
    return new Promise((resolve, reject) => {
      const ids = req.body
      if (ids instanceof Array) {
        QuestionModel.deleteMany({ _id: ids, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_QUESTION) }, (err, data) => {
          if (err) {
            reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
          } else if (!data.n) {
            reject({ status: __CONSTANT.STATUS_CODE.NOTFOUND })
          } else {
            resolve({ message: ids.length > 1 ? 'Xóa danh sách câu hỏi thành công.' : 'Xóa câu hỏi thành công.' })
          }
        })
      } else {
        reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST })
      }
    })
  }
}

module.exports = questionService
