const baseService = require('./')
const SubjectModel = require('../models/subjectModel')

class subjectService extends baseService {
  check({ _id, code }) {
    return new Promise((resolve, reject) => {
      if (code) {
        SubjectModel.findOne({ code: { $regex: code, $options: 'i' } }).exec((err, data) => {
          if (err) {
            reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
          } else if (data && !data._id.equals(_id) && data.code.toLowerCase() === code.toLowerCase()) {
            reject({ status: __CONSTANT.STATUS_CODE.CONFLICT, content: { errors: { code: { kind: 'duplicate' } } } })
          } else {
            resolve()
          }
        })
      } else {
        reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST })
      }
    })
  }

  get(req) {
    console.log(req.user.subjects.map(item => item._id))
    return new Promise((resolve, reject) => {
      let conditions = this.checkViewAllRole(req.user, req.conditions, __CONSTANT.ROLES.VIEW_ALL_SUBJECT)
      SubjectModel.find(conditions).sort(req.pagination.order).skip(req.pagination.skip).limit(req.pagination.limit).populate('updatedU', 'email').populate('createdU', 'email').exec((err, data) => {
        if (err) {
          reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
        } else {
          SubjectModel.countDocuments(conditions).exec((err, total) => {
            if (err) {
              reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
            } else {
              resolve(__utils.pagination(data, total, req.pagination))
            }
          })
        }
      })
    })
  }

  add(req) {
    return new Promise((resolve, reject) => {
      if (req.body) {
        this.check(req.body).then(_ => {
          req.body.chapters = [...new Set(req.body.chapters)]
          req.body.createdU = req.user._id
          let model = new SubjectModel(req.body)
          model.save(err => {
            if (err) {
              reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err })
            } else {
              resolve({ message: 'Thêm môn học thành công.' })
            }
          })
        }, reject)
      } else {
        reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST })
      }
    })
  }

  save(req) {
    return new Promise((resolve, reject) => {
      const id = req.params.id
      if (id && req.body) {
        this.check(req.body).then(_ => {
          SubjectModel.findOne({ _id: id, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_SUBJECT) }).exec((err, data) => {
            if (err) {
              reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
            } else if (!data) {
              reject({ status: __CONSTANT.STATUS_CODE.NOTFOUND })
            } else {
              req.body.chapters = [...new Set(req.body.chapters)]
              req.body.updatedD = new Date()
              req.body.updatedU = req.user._id
              data.set(req.body)
              data.save(err => {
                if (err) {
                  reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err })
                } else {
                  resolve({ message: 'Cập nhật môn học thành công.' })
                }
              })
            }
          })
        }, reject)
      } else {
        reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST })
      }
    })
  }

  del(req) {
    return new Promise((resolve, reject) => {
      const ids = req.body
      if (ids instanceof Array) {
        SubjectModel.deleteMany({ _id: ids, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_SUBJECT) }, (err, data) => {
          if (err) {
            reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
          } else if (!data.deletedCount) {
            reject({ status: __CONSTANT.STATUS_CODE.NOTFOUND })
          } else {
            resolve({ message: ids.length > 1 ? 'Xóa danh sách môn học thành công.' : 'Xóa môn học thành công.' })
          }
        })
      } else {
        reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST })
      }
    })
  }
}

module.exports = subjectService
