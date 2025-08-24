/**
 * Created by NguyenNV on 12/08/2025.
 */
const appController = require('./')
const auth = require('../middlewares/auth')
const UserService = require('../services/userService')

class userController extends appController {
  constructor (router) {
    super()
    super._service = new UserService()

    if (router) {
      router.get('/',
        auth.valid([__CONSTANT.ROLES.VIEW_ACCOUNT]),
        this.base('get'))

      router.get('/:id',
        auth.valid([__CONSTANT.ROLES.ANONYMOUS]),
        this.base('getUserInfo'))

      router.post('/check',
        auth.valid([__CONSTANT.ROLES.EDIT_ACCOUNT]),
        this.base('check', 'body'))

      router.post('/',
        auth.valid([__CONSTANT.ROLES.EDIT_ACCOUNT]),
        this.base('add'))

      router.post('/login', this.base('login'))
      router.post('/token', this.base('getToken'))

      router.put('/:id',
        auth.valid([__CONSTANT.ROLES.EDIT_ACCOUNT]),
        this.base('save'))
      // router.delete('/', this.base('del'))

      router.put('/:id/active',
        auth.valid([__CONSTANT.ROLES.ACTIVE_ACCOUNT]),
        this.base('active'))

      router.put('/:id/password',
        (req, res, next) => {
          if (req.user._id.equals(req.params.id)) {
            return auth.valid([__CONSTANT.ROLES.ANONYMOUS])(req, res, next)
          }
          return auth.valid([__CONSTANT.ROLES.CHANGE_ACCOUNT_PASSWORD])(req, res, next)
        },
        this.base('changePassword'))

      router.put('/logout',
        auth.valid([__CONSTANT.ROLES.ANONYMOUS]),
        this.base('logout'))
    }
  }
}

module.exports = userController
