/**
 * Created by NguyenNV on 12/08/2025.
 */
const appController = require('./')
const auth = require('../middlewares/auth')
const DepartmentService = require('../services/departmentService')

class departmentController extends appController {
  constructor (router) {
    super()
    super._service = new DepartmentService()

    if (router) {
      router.get('/',
        auth.valid([__CONSTANT.ROLES.VIEW_DEPARTMENT, __CONSTANT.ROLES.EDIT_ACCOUNT]),
        this.base('get'))

      router.post('/check',
        auth.valid([__CONSTANT.ROLES.EDIT_DEPARTMENT]),
        this.base('check', 'body'))

      router.post('/',
        auth.valid([__CONSTANT.ROLES.EDIT_DEPARTMENT]),
        this.base('add'))

      router.put('/:id',
        auth.valid([__CONSTANT.ROLES.EDIT_DEPARTMENT]),
        this.base('save'))

      router.delete('/',
        auth.valid([__CONSTANT.ROLES.DEL_DEPARTMENT]),
        this.base('del'))
    }
  }
}

module.exports = departmentController
