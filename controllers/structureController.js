/**
 * Created by NguyenNV on 12/08/2025.
 */
const appController = require('./')
const auth = require('../middlewares/auth')
const StructureService = require('../services/structureService')

class structureController extends appController {
  constructor (router) {
    super()
    super._service = new StructureService()

    if (router) {
      router.post('/check',
        auth.valid([__CONSTANT.ROLES.EDIT_STRUCTURE]),
        this.base('check', 'body'))

      router.get('/',
        auth.valid([__CONSTANT.ROLES.VIEW_STRUCTURE]),
        this.base('get'))

      router.post('/',
        auth.valid([__CONSTANT.ROLES.EDIT_STRUCTURE]),
        this.base('add'))

      router.put('/:id',
        auth.valid([__CONSTANT.ROLES.EDIT_STRUCTURE]),
        this.base('save'))

      router.put('/:id/approve',
        auth.valid([__CONSTANT.ROLES.APPROVE_STRUCTURE]),
        this.base('approve'))

      router.delete('/',
        auth.valid([__CONSTANT.ROLES.DEL_STRUCTURE]),
        this.base('del'))
    }
  }
}

module.exports = structureController
