/**
 * Created by NguyenNV on 12/08/2025.
 */
const appController = require('./')
const auth = require('../middlewares/auth')
const RoleService = require('../services/roleService')

class roleController extends appController {
  constructor(router) {
    super()
    super._service = new RoleService()

    if (router) {
      router.post('/check',
        auth.valid([__CONSTANT.ROLES.EDIT_ROLE]),
        this.base('check', 'body'))

      router.get('/',
        auth.valid([__CONSTANT.ROLES.VIEW_ROLE, __CONSTANT.ROLES.EDIT_ACCOUNT]),
        this.base('get'))

      router.post('/',
        auth.valid([__CONSTANT.ROLES.EDIT_ROLE]),
        this.base('add'))

      router.put('/:id',
        auth.valid([__CONSTANT.ROLES.EDIT_ROLE]),
        this.base('save'))

      router.delete('/',
        auth.valid([__CONSTANT.ROLES.DEL_ROLE]),
        this.base('del'))

      router.get('/features',
        auth.valid([__CONSTANT.ROLES.EDIT_ROLE]),
        this.getRole.bind(this))
    }
  }

  getRole(req, res) {
    let features = __utils.getFeatures()
    __utils.encryptFeatures(features)
    res.status(__CONSTANT.STATUS_CODE.OK).json(features)
  }
}

module.exports = roleController
