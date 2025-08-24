const express = require('express')
const mongoose = require('mongoose')

const app = express()

global.__basedir = __dirname

require('./services/utilService')
require('./config/constant')
require('./config')
require('./routes')(app)

app.use('/logs', express.static('logs'))

// DB connection check
mongoose.connect(__config.db.uri, {
  dbName: __config.db.name,
  useNewUrlParser: true
}).then(_ => {
  __utils.logger.log(`Database name: ${__config.db.name}, uri: ${__config.db.uri}, status: Ready`)
  console.log(`Database name: ${__config.db.name}, uri: ${__config.db.uri}, status: Ready`)
}, err => {
  __utils.logger.error(err)
  console.log(err)
})

// Creating server and instance of socket
const server = (__config.ssl ? require('https') : require('http')).createServer(app)
require('./socket')(server)
__utils.logger.log(`Socket listen on ${__utils.getBaseUrl()}`)

// If everything OK -> start server
server.listen({
  host: __config.host,
  port: __config.port
}, err => {
  if (err) {
    __utils.logger.error(err)
  } else {
    console.log(`API on fire at ${__utils.getBaseUrl()}`);
    __utils.logger.log(`API on fire at ${__utils.getBaseUrl()}`)
  }
})
