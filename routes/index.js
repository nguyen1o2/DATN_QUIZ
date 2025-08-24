/**
 * Created by NguyenNV on 12/07/2025.
 */
const express = require('express')
const cors = require('cors')
const bodyParser = require('body-parser')
// const cookieParser = require('cookie-parser')
const search = require('../middlewares/search')
const paging = require('../middlewares/paging')
const error = require('../middlewares/error')
const auth = require('../middlewares/auth')

module.exports = app => {
  // Config for view can call api
  app.use(cors((req, cb) => {
    cb(null, { origin: __config.viewUrl.includes(req.header("Origin")) });
  }))

  app.set('trust proxy', true)

  // Base config
  app.use(express.json({ limit: "50mb" }));
  app.use(__utils.logger.request)
  app.use(auth.middleware)
  app.use(bodyParser.json())
  // app.use(cookieParser())
  app.use(search)
  app.use(paging)

  app.get("/", (req, res) => res.send("Hello World!"));

  // Api route config
  const apiMap = [
    // {
    //   path: 'app',
    //   controller: 'index'
    // },
    {
      path: 'question',
      controller: 'questionController'
    },
    {
      path: 'subject',
      controller: 'subjectController'
    },
    {
      path: 'structure',
      controller: 'structureController'
    },
    {
      path: 'exam',
      controller: 'examController'
    },
    {
      path: 'session',
      controller: 'sessionController'
    },
    {
      path: 'student',
      controller: 'studentController'
    },
    {
      path: 'user',
      controller: 'userController'
    },
    {
      path: 'role',
      controller: 'roleController'
    },
    {
      path: 'department',
      controller: 'departmentController'
    },
    {
      path: 'statistic',
      controller: 'statisticController'
    }
  ]

  apiMap.forEach(item => {
    const router = express.Router()

    // eslint-disable-next-line no-unused-vars
    const controllerInstance = new (require(`../controllers/${item.controller}`))(router)

    // Finally mapping route to network
    app.use(`${__config.apiBasePath}/${item.path}`, router)
  })

  app.use(error)
}
