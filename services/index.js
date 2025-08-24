class baseService {
  constructor () {
    this.secret = __utils.generateSecret(14)
  }

  checkViewAllRole (user, conditions, role) {
    if (user.isAdmin || user.features.includes(role)) {
      return conditions
    }

    switch (role) {
      case __CONSTANT.ROLES.VIEW_ALL_SUBJECT:
        return {
          $or: [
            { ...conditions, _id: { $in: user.subjects.map(item => item._id) } },
            { createdU: user._id }
          ]
        }
      default:
        return {
          ...conditions,
          createdU: user._id
        }
    }
  }
}

module.exports = baseService
