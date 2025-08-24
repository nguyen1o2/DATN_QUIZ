const baseService = require('./')
const DepartmentModel = require('../models/departmentModel')

class departmentService extends baseService {
  check ({ _id, name }) {
    return new Promise((resolve, reject) => {
      if (name) {
        DepartmentModel.findOne({ name: { $regex: name, $options: 'i' } }).exec((err, data) => {
          if (err) {
            reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
          } else if (data && !data._id.equals(_id) && data.name.toLowerCase() === name.toLowerCase()) {
            reject({ status: __CONSTANT.STATUS_CODE.CONFLICT, content: { errors: { name: { kind: 'duplicate' } } } })
          } else {
            resolve()
          }
        })
      } else {
        reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST })
      }
    })
  }

  get (req) {
    return new Promise((resolve, reject) => {
      let conditions = this.checkViewAllRole(req.user, req.conditions, __CONSTANT.ROLES.VIEW_ALL_DEPARTMENT)
      DepartmentModel.find(conditions).sort(req.pagination.order).skip(req.pagination.skip).limit(req.pagination.limit).populate('updatedU', 'email').populate('createdU', 'email').exec((err, data) => {
        if (err) {
          reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
        } else {
          DepartmentModel.countDocuments(conditions).exec((err, total) => {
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

  add (req) {
    return new Promise((resolve, reject) => {
      if (req.body) {
        this.check(req.body).then(_ => {
          let model = new DepartmentModel(req.body)
          model.createdU = req.user._id

          model.save(err => {
            if (err) {
              reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err })
            } else {
              resolve({ message: 'Thêm bộ môn thành công.' })
            }
          })
        }, reject)
      } else {
        reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST })
      }
    })
  }

  save (req) {
    return new Promise((resolve, reject) => {
      const id = req.params.id
      if (id && req.body) {
        this.check(req.body).then(_ => {
          DepartmentModel.findOne({ _id: id, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_DEPARTMENT) }).exec((err, data) => {
            if (err) {
              reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
            } else if (!data) {
              reject({ status: __CONSTANT.STATUS_CODE.NOTFOUND })
            } else {
              req.body.updatedD = new Date()
              req.body.updatedU = req.user._id
              data.set(req.body)
              data.save(err => {
                if (err) {
                  reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err })
                } else {
                  resolve({ message: 'Cập nhật bộ môn thành công.' })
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

  del (req) {
    return new Promise((resolve, reject) => {
      const ids = req.body
      if (ids instanceof Array) {
        DepartmentModel.deleteMany({ _id: ids, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_DEPARTMENT) }, (err, data) => {
          if (err) {
            reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
          } else if (!data.n) {
            reject({ status: __CONSTANT.STATUS_CODE.NOTFOUND })
          } else {
            resolve({ message: ids.length > 1 ? 'Xóa danh sách bộ môn thành công.' : 'Xóa bộ môn thành công.' })
          }
        })
      } else {
        reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST })
      }
    })
  }
}

module.exports = departmentService
