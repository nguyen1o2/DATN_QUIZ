/**
 * Created by NguyenNV on 12/07/2025.
 */
const UserModel = require('../models/userModel')
const UserService = require('../services/userService')

class Auth {
  constructor () {
    this.parseUser = this.parseUser.bind(this)
    this.middleware = this.middleware.bind(this)
    this.valid = this.valid.bind(this)
  }

  static getInstance () {
    if (!this.instance) {
      this.instance = new Auth()
    }
    return this.instance
  }

  parseUser (token) {
    return new Promise((resolve, reject) => {
      try {
        const info = __utils.jwt.verify(token, null, {
          algorithm: 'HS512'
        })
        if (info && info._id) {
          UserModel.findById(info._id).populate('department').populate('roles').populate('subjects').exec((err, data) => {
            if (err) {
              reject({ status: __CONSTANT.STATUS_CODE.UNAUTHORIZED })
            } else {
              if (data && data.active) {
                resolve(data)
              } else {
                reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED })
              }
            }
          })
        } else {
          reject({ status: __CONSTANT.STATUS_CODE.UNAUTHORIZED })
        }
      } catch (err) {
        reject({ status: __CONSTANT.STATUS_CODE.UNAUTHORIZED })
      }
    })
  }

  middleware (req, res, next) {
    const token = (req.headers.authorization || '').replace('Bearer ', '')
    if (token) {
      this.parseUser(token).then(user => {
        req.user = user
        next()
      }, err => {
        res.sendStatus(err.status)
      })
    } else {
      next()
    }
  }

  valid (roles) {
    return (req, res, next) => {
      if (req.user) {
        const data = req.user
        const appFeatures = __utils.getFeatures()
        const features = UserService.getUserFeatures(appFeatures, data)
        if (
          data.isAdmin ||
          roles.some(role => features.includes(role) || role === __CONSTANT.ROLES.ANONYMOUS)
        ) {
          req.user.features = features
          next()
        } else {
          res.sendStatus(__CONSTANT.STATUS_CODE.NOTALLOWED)
        }
      } else {
        res.sendStatus(__CONSTANT.STATUS_CODE.UNAUTHORIZED)
      }
    }
  }
}

module.exports = Auth.getInstance()
