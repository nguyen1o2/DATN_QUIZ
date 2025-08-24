const baseService = require('./')
const StructureModel = require('../models/structureModel')

class structureService extends baseService {
  check ({ _id, code }) {
    return new Promise((resolve, reject) => {
      if (code) {
        StructureModel.findOne({ code: { $regex: code, $options: 'i' } }).exec((err, data) => {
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

  get (req) {
    return new Promise((resolve, reject) => {
      let conditions = this.checkViewAllRole(req.user, req.conditions, __CONSTANT.ROLES.VIEW_ALL_STRUCTURE)
      StructureModel.find(conditions).sort(req.pagination.order).skip(req.pagination.skip).limit(req.pagination.limit).populate('updatedU', 'email').populate('createdU', 'email').populate('subject').exec((err, data) => {
        if (err) {
          reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
        } else {
          StructureModel.countDocuments(conditions).exec((err, total) => {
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
          let model = new StructureModel(req.body)
          model.createdU = req.user._id

          model.save(err => {
            if (err) {
              reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err })
            } else {
              resolve({ message: 'Thêm cấu trúc đề thi thành công.' })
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
          StructureModel.findOne({ _id: id, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_STRUCTURE) }).exec((err, data) => {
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
                  resolve({ message: 'Cập nhật cấu trúc đề thi thành công.' })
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

  approve (req) {
    return new Promise((resolve, reject) => {
      const id = req.params.id
      if (id && req.body) {
        StructureModel.findOne({ _id: id, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_STRUCTURE) }).exec((err, data) => {
          if (err) {
            reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
          } else if (!data) {
            reject({ status: __CONSTANT.STATUS_CODE.NOTFOUND })
          } else {
            req.body.updatedD = new Date()
            req.body.updatedU = req.user._id
            data.approved = !!req.body.approved
            data.approvedU = req.user._id
            data.approvedD = new Date()
            data.save(err => {
              if (err) {
                reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err })
              } else {
                resolve({ message: data.approved ? 'Duyệt cấu trúc đề thi thành công.' : 'Bỏ duyệt cấu trúc đề thi thành công.' })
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
        StructureModel.deleteMany({ _id: ids, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_STRUCTURE) }, (err, data) => {
          if (err) {
            reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
          } else if (!data.n) {
            reject({ status: __CONSTANT.STATUS_CODE.NOTFOUND })
          } else {
            resolve({ message: ids.length > 1 ? 'Xóa danh sách cấu trúc đề thi thành công.' : 'Xóa cấu trúc đề thi thành công.' })
          }
        })
      } else {
        reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST })
      }
    })
  }
}

module.exports = structureService
