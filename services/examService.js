const baseService = require('./')
const StructureModel = require('../models/structureModel')
const QuestionModel = require('../models/questionModel')
const ExamModel = require('../models/examModel')

class examService extends baseService {
  randomSortQuestions (questions, quantity) {
    let newList = Object.assign([], questions)
    while (newList.length !== Number(quantity)) {
        // Random index for remove
        let removedIndex = parseInt(Math.random() * newList.length);
        newList.splice(removedIndex, 1);
    }
    return newList
  }

  validToGenerate (structure, questions) {
    return new Promise((resolve, reject) => {
      let total = 0
      let data = []

      if (structure.advanceMode) {
        structure.subject.chapters.forEach((chapter, index) => {
          for (let k in __CONSTANT.LEVELS) {
            let level = __CONSTANT.LEVELS[k]
            let key = chapter._id.toString() + '_' + level._id
            if (structure.settings.hasOwnProperty(key)) {
              let { quantity } = structure.settings[key]
              let chapterQuestions = questions.filter(i => i.chapter.equals(chapter._id) && i.level === level._id)

              if (quantity > chapterQuestions.length) {
                reject(`Số lượng câu hỏi ${level.name.toLowerCase()} của chương ${index + 1}: ${chapter.name} trong ngân hàng câu hỏi không đủ để tạo đề thi`)
                return
              } else {
                data = data.concat(this.randomSortQuestions(chapterQuestions, quantity))
              }
              total += quantity
            }
          }
        })
      } else {
        for (let k in __CONSTANT.LEVELS) {
          let level = __CONSTANT.LEVELS[k]
          if (structure.settings[level._id]) {
            let { quantity } = structure.settings[level._id]
            let levelQuestions = questions.filter(i => i.level === level._id)

            if (Number(quantity) > levelQuestions.length) {
                reject(`Số lượng câu hỏi ${level.name.toLowerCase()} trong ngân hàng câu hỏi không đủ để tạo đề thi`);
                return;
            } else {
                data = data.concat(this.randomSortQuestions(levelQuestions, quantity));
            }
            total += Number(quantity);
          }
        }
      }
      if (!total || total > questions.length) {
        reject(`Số lượng câu hỏi trong ngân hàng câu hỏi không đủ để tạo đề thi`)
      } else {
        resolve(__utils.mixArray(data))
      }
    })
  }

  check ({ _id, code }) {
    return new Promise((resolve, reject) => {
      if (code) {
        ExamModel.findOne({ code: { $regex: code, $options: 'i' } }).exec((err, data) => {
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
      let conditions = this.checkViewAllRole(req.user, req.conditions, __CONSTANT.ROLES.VIEW_ALL_EXAM)
      ExamModel.find(conditions).sort(req.pagination.order).skip(req.pagination.skip).limit(req.pagination.limit).populate('updatedU', 'email').populate('createdU', 'email').populate('subject').populate('structure').lean().exec((err, data) => {
        if (err) {
          reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
        } else {
          data = data.map(item => {
            item.questions = item.questions.map(question => {
              let chapterIndex = question.subject.chapters.findIndex(chapter => chapter._id.equals(question.chapter))
              question.chapter = {
                ...question.subject.chapters[chapterIndex],
                index: chapterIndex
              }
              question.level = __utils.object(__CONSTANT.LEVELS).findById(question.level)
              return question
            })
            return item
          })
          ExamModel.countDocuments(conditions).exec((err, total) => {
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
        // Get all questions from db
        StructureModel.findOne({ _id: req.body.structure, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_STRUCTURE) }).populate('subject').exec((err, structure) => {
          if (err) {
            reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err })
          } else if (!structure) {
            reject({ status: __CONSTANT.STATUS_CODE.NOTFOUND })
          } else {
            QuestionModel.find({ subject: structure.subject._id, approved: true, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_QUESTION) }).populate('subject').lean().exec((err, questions) => {
              if (err) {
                reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err })
              } else {
                this.validToGenerate(structure, questions).then(data => {
                  let body = req.body
                  body.questions = data
                  body.createdU = req.user._id

                  let model = new ExamModel(body)
                  model.save(err => {
                    if (err) {
                      reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err })
                    } else {
                      resolve({ message: 'Thêm đề thi thành công.' })
                    }
                  })
                }, err => {
                  reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST, content: err })
                })
              }
            })
          }
        })
      } else {
        reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST })
      }
    })
  }

  // save (req) {
  //   return new Promise((resolve, reject) => {
  //     const id = req.params.id
  //     if (id && req.body) {
  //       ExamModel.findById(id, (err, data) => {
  //         if (err) {
  //           reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
  //         } else {
  //           req.body.updatedD = new Date()
  //           data.set(req.body)
  //           data.save(err => {
  //             if (err) {
  //               reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err })
  //             } else {
  //               resolve({ message: 'Cập nhật đề thi thành công.' })
  //             }
  //           })
  //         }
  //       })
  //     } else {
  //       reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST })
  //     }
  //   })
  // }

  del (req) {
    return new Promise((resolve, reject) => {
      const ids = req.body
      if (ids instanceof Array) {
        ExamModel.deleteMany({ _id: ids, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_EXAM) }, (err, data) => {
          if (err) {
            reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err })
          } else if (!data.n) {
            reject({ status: __CONSTANT.STATUS_CODE.NOTFOUND })
          } else {
            resolve({ message: ids.length > 1 ? 'Xóa danh sách đề thi thành công.' : 'Xóa đề thi thành công.' })
          }
        })
      } else {
        reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST })
      }
    })
  }
}

module.exports = examService
