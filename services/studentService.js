const baseService = require('./')
const StudentModel = require('../models/studentModel')
const ExcelService = require('../services/excelService')

class studentService extends baseService {
  check({ _id, code }) {
    return new Promise((resolve, reject) => {
      if (code) {
        code = parseInt(code)
        StudentModel.findOne({ code: code }).exec((err, data) => {
          if (err) {
            reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
          } else if (data && !data._id.equals(_id) && data.code === code) {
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
    return new Promise((resolve, reject) => {
      let conditions = this.checkViewAllRole(req.user, req.conditions, __CONSTANT.ROLES.VIEW_ALL_STUDENT)
      // StudentModel.find(conditions).sort(req.pagination.order).select('-fingers').skip(req.pagination.skip).limit(req.pagination.limit).populate('updatedU', 'email').populate('createdU', 'email').exec((err, data) => {
      StudentModel.find(conditions).sort(req.pagination.order).skip(req.pagination.skip).limit(req.pagination.limit).populate('updatedU', 'email').populate('createdU', 'email').exec((err, data) => {
        if (err) {
          reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
        } else {
          StudentModel.countDocuments(conditions).exec((err, total) => {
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
      if (req.body && req.body instanceof Array) {
        let data = req.body
        StudentModel.find({ code: { $in: data.map(item => item.code) } }).lean().exec((err, students) => {
          if (err) {
            reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
          } else {
            data = data.filter(item => students.findIndex(item1 => item1.code === item.code) === -1).map(item => ({
              ...item,
              createdU: req.user._id
            }))
            if (data.length) {
              StudentModel.insertMany(data, (err, data) => {
                if (err) {
                  reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err })
                } else {
                  resolve({ message: 'Thêm sinh viên thành công.' })
                }
              })
            } else {
              reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST })
            }
          }
        })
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
          StudentModel.findOne({ _id: id, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_STUDENT) }).exec((err, data) => {
            debugger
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
                  resolve({ message: 'Cập nhật sinh viên thành công.' })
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
        StudentModel.deleteMany({ _id: ids, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_STUDENT) }, (err, data) => {
          if (err) {
            reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
          } else if (!data.deletedCount) {
            reject({ status: __CONSTANT.STATUS_CODE.NOTFOUND })
          } else {
            resolve({ message: ids.length > 1 ? 'Xóa danh sách sinh viên thành công.' : 'Xóa sinh viên thành công.' })
          }
        })
      } else {
        reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST })
      }
    })
  }

  uploadExcel(req) {
    return new Promise((resolve, reject) => {
      if (req.files && req.files.length) {
        let data = []
        let patternFile = __CONSTANT.FILE.PATTERN.STUDENTFORMSESSION

        req.files.forEach(file => {
          let uFile = new ExcelService(file.buffer, __CONSTANT.EXCELREADERTYPE.STREAM)
          data = data.concat(uFile.getDataByPatternFile(patternFile))
        })

        data = data.filter((item, index) => data.findIndex(item1 => item1.code === item.code) === index)

        if (req.body.all) {
          resolve({
            items: data,
            message: `Có ${data.length} sinh viên được đọc từ tệp excel`
          })
        } else {
          StudentModel.find({ code: { $in: data.map(item => item.code) } }).lean().exec((err, students) => {
            if (err) {
              reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
            } else {
              data = data.filter(item => students.findIndex(item1 => item1.code === item.code) === -1)
              resolve({
                items: data,
                message: `Có ${data.length + students.length} sinh viên được đọc từ tệp excel${students.length ? `, trong đó có ${students.length} sinh viên đã tồn tại trong cơ sở dữ liệu` : ''}`
              })
            }
          })
        }
      } else {
        reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST })
      }
    })
  }
}

module.exports = studentService
