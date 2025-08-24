/**
 * Created by NguyenNV on 12/08/2025.
 */

class appController {
  constructor () {
    this.base = this.base.bind(this)
  }

  base (func, key) {
    return (req, res) => {
      this._service[func](key ? req[key] : req).then(data => {
        console.log(data)
        res.status(__CONSTANT.STATUS_CODE.OK).json(data)
      }, err => {
        console.log(err)
        res.status(err.status).json(err.content)
      })
    }
  }
}

module.exports = appController
