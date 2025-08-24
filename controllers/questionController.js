/**
 * Created by NguyenNV on 12/07/2025.
 */
const appController = require('./')
const auth = require('../middlewares/auth')
const QuestionService = require('../services/questionService')

class questionController extends appController {
  constructor (router) {
    super()
    super._service = new QuestionService()

    this.getLevels = this.getLevels.bind(this)

    if (router) {
      router.get('/levels',
        auth.valid([__CONSTANT.ROLES.ANONYMOUS]),
        this.getLevels)

      router.get('/',
        auth.valid([__CONSTANT.ROLES.VIEW_QUESTION]),
        this.base('get'))

      router.post('/',
        auth.valid([__CONSTANT.ROLES.EDIT_QUESTION]),
        this.base('add'))

      router.put('/:id',
        auth.valid([__CONSTANT.ROLES.EDIT_QUESTION]),
        this.base('save'))

      router.put('/:id/approve',
        auth.valid([__CONSTANT.ROLES.APPROVE_QUESTION]),
        this.base('approve'))

      router.delete('/',
        auth.valid([__CONSTANT.ROLES.DEL_QUESTION]),
        this.base('del'))
    }
  }

  getLevels (req, res) {
    let levels = []
    for (let key in __CONSTANT.LEVELS) {
      levels.push(__CONSTANT.LEVELS[key])
    }
    res.status(__CONSTANT.STATUS_CODE.OK).json(levels)
  }
}

module.exports = questionController
