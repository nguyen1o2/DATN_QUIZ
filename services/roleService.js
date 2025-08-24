const baseService = require('./')
const RoleModel = require('../models/roleModel')

class roleService extends baseService {
  check ({ _id, name }) {
    return new Promise((resolve, reject) => {
      if (name) {
        RoleModel.findOne({ name: { $regex: name, $options: 'i' } }).exec((err, data) => {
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
      let conditions = this.checkViewAllRole(req.user, req.conditions, __CONSTANT.ROLES.VIEW_ALL_ROLE)
      RoleModel.find(conditions).populate('updatedU', 'email').populate('createdU', 'email').sort(req.pagination.order).skip(req.pagination.skip).limit(req.pagination.limit).lean().exec((err, data) => {
        if (err) {
          reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
        } else {
          data = data.map(d => {
            let features = __utils.findFeatureByIDs(d.features)
            __utils.encryptFeatures(features)
            d.features = features
            return d
          })
          RoleModel.countDocuments(conditions).exec((err, total) => {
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

  parseFeatures (features = []) {
    return features.map(hash => {
      try {
        return __utils.decryptFeatures(hash)
      } catch (err) {
        __utils.logger.log(err)
      }
    }).filter(feature => feature)
  }

  add (req) {
    return new Promise((resolve, reject) => {
      if (req.body) {
        this.check(req.body).then(_ => {
          // body.features = this.parseFeatures(body.features)
          let model = new RoleModel(req.body)
          model.createdU = req.user._id

          model.save(err => {
            if (err) {
              reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err })
            } else {
              resolve({ message: 'Thêm quyền thành công.' })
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
          RoleModel.findOne({ _id: id, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_ROLE) }).exec((err, data) => {
            if (err) {
              reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
            } else if (!data) {
              reject({ status: __CONSTANT.STATUS_CODE.NOTFOUND })
            } else {
              req.body.updatedD = new Date()
              req.body.updatedU = req.user._id
              // req.body.features = this.parseFeatures(req.body.features)
              data.set(req.body)
              data.save(err => {
                if (err) {
                  reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err })
                } else {
                  resolve({ message: 'Cập nhật quyền thành công.' })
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
        RoleModel.deleteMany({ _id: ids, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_ROLE) }, (err, data) => {
          if (err) {
            reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
          } else if (!data.n) {
            reject({ status: __CONSTANT.STATUS_CODE.NOTFOUND })
          } else {
            resolve({ message: ids.length > 1 ? 'Xóa danh sách quyền thành công.' : 'Xoá quyền thành công.' })
          }
        })
      } else {
        reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST })
      }
    })
  }
}

module.exports = roleService
