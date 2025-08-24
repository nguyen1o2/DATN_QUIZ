/**
 * Created by NguyenNV on 12/08/2025.
 */
const appController = require('./')
const auth = require('../middlewares/auth')
const StudentService = require('../services/studentService')
const multer = require('multer')
const upload = multer()

class studentController extends appController {
  constructor (router) {
    super()
    super._service = new StudentService()

    if (router) {
      router.post('/check',
        auth.valid([__CONSTANT.ROLES.EDIT_STUDENT]),
        this.base('check', 'body'))

      router.get('/',
        auth.valid([__CONSTANT.ROLES.VIEW_STUDENT]),
        this.base('get'))

      router.post('/',
        auth.valid([__CONSTANT.ROLES.EDIT_STUDENT]),
        this.base('add'))

      router.put('/:id',
        auth.valid([__CONSTANT.ROLES.EDIT_STUDENT]),
        this.base('save'))

      router.delete('/',
        auth.valid([__CONSTANT.ROLES.DEL_STUDENT]),
        this.base('del'))

      router.post('/excel',
        auth.valid([__CONSTANT.ROLES.EDIT_STUDENT]),
        upload.array('files'),
        this.base('uploadExcel'))
    }
  }
}

module.exports = studentController
