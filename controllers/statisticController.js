/**
 * Created by NguyenNV on 12/08/2025.
 */
const appController = require('./')
const auth = require('../middlewares/auth')
const StatisticService = require('../services/statisticService')

class statisticController extends appController {
  constructor (router) {
    super()
    super._service = new StatisticService()

    if (router) {
      router.get('/subjects',
        auth.valid([__CONSTANT.ROLES.ANONYMOUS]),
        this.base('getSubjects'))

      router.get('/subjects/:id',
        auth.valid([__CONSTANT.ROLES.ANONYMOUS]),
        this.base('getSubject'))
    }
  }
}

module.exports = statisticController
