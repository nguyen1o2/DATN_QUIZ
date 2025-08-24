/**
 * Created by NguyenNV on 12/08/2025.
 */
const appController = require('./')
const auth = require('../middlewares/auth')
const SubjectService = require('../services/subjectService')

class subjectController extends appController {
  constructor (router) {
    super()
    super._service = new SubjectService()

    if (router) {
      router.post('/check',
        auth.valid([__CONSTANT.ROLES.EDIT_SUBJECT]),
        this.base('check', 'body'))

      router.get('/',
        auth.valid([__CONSTANT.ROLES.VIEW_SUBJECT, __CONSTANT.ROLES.EDIT_STRUCTURE, __CONSTANT.ROLES.EDIT_QUESTION, __CONSTANT.ROLES.EDIT_SESSION]),
        this.base('get'))

      router.post('/',
        auth.valid([__CONSTANT.ROLES.EDIT_SUBJECT]),
        this.base('add'))

      router.put('/:id',
        auth.valid([__CONSTANT.ROLES.EDIT_SUBJECT]),
        this.base('save'))

      router.delete('/',
        auth.valid([__CONSTANT.ROLES.DEL_SUBJECT]),
        this.base('del'))
    }
  }
}

module.exports = subjectController
