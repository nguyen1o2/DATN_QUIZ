/**
 * Created by NguyenNV on 2019-08-10
 */

module.exports = (err, req, res, next) => {
  if (err) {
    __utils.logger.error(err)
    res.sendStatus(__CONSTANT.STATUS_CODE.SERVERERROR)
  } else {
    next()
  }
}
