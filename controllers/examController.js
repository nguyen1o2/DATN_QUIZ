/**
 * Created by NguyenNV on 12/08/2025.
 */
const appController = require('./')
const auth = require('../middlewares/auth')
const ExamService = require('../services/examService')

class examController extends appController {
  constructor (router) {
    super()
    super._service = new ExamService()

    if (router) {
      router.post('/check',
        auth.valid([__CONSTANT.ROLES.EDIT_EXAM]),
        this.base('check', 'body'))

      router.get('/',
        auth.valid([__CONSTANT.ROLES.VIEW_EXAM, __CONSTANT.ROLES.EDIT_SESSION]),
        this.base('get'))

      router.post('/',
        auth.valid([__CONSTANT.ROLES.EDIT_EXAM]),
        this.base('add'))

      // router.put('/:id',
      //   auth.valid([__CONSTANT.ROLES.EDIT_EXAM]),
      //   this.base('save'))

      router.delete('/',
        auth.valid([__CONSTANT.ROLES.DEL_EXAM]),
        this.base('del'))
    }
  }
}

module.exports = examController
