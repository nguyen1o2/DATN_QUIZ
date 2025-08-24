const baseService = require('../services')

class studentSocket extends baseService {
  constructor (socket) {
    super()

    this.socket = socket

    socket.on('disconnecting', this.onDisconnecting.bind(this))
    socket.on('student.fingerprint.server.on', this.pluggedIn.bind(this))
    socket.on('student.fingerprint.server.off', this.pluggedOut.bind(this))
    socket.on('student.fingerprint.server.refresh', this.refresh.bind(this))
    socket.on('student.fingerprint.server.mode', this.setMode.bind(this))
    socket.on('student.fingerprint.server.message', this.setMessage.bind(this))
    socket.on('student.fingerprint.server.finger', this.setFinger.bind(this))
  }

  onDisconnecting () {
    if (this.roomId) {
      __utils.logger.log('Quiz teacher client đã tắt gửi thông tin mất kết nối với máy chấm vân tay lên web')
      this.socket.to(this.roomId).emit('student.fingerprint.web.off')
    }
  }

  pluggedIn (name, sn, room) {
    this.roomId = room
    this.socket.to(room).emit('student.fingerprint.web.on', name, sn)
    __utils.logger.log(`Gửi thông tin thiết bị chấm vân tay ${name}, ${sn} lên web`)
  }

  pluggedOut (room) {
    this.roomId = room
    this.socket.to(room).emit('student.fingerprint.web.off')
    __utils.logger.log('Mất kết nối với máy chấm vân tay')
  }

  refresh (room) {
    this.socket.to(room).emit('student.fingerprint.client.get')
    __utils.logger.log('Web yêu cầu client gửi thông tin máy chấm vân tay')
  }

  setMode (mode, room) {
    this.socket.to(room).emit('student.fingerprint.client.mode', mode)
    __utils.logger.log('Cập nhật trạng thái cho thiết bị chấm vân tay')
  }

  setMessage (content, type, room) {
    this.roomId = room
    this.socket.to(room).emit('student.fingerprint.web.message', content, type)
    __utils.logger.log(`Gửi tin nhắn từ thiết bị chấm vân tay lên web ${content}`)
  }

  setFinger (template, image, room) {
    this.roomId = room
    this.socket.to(room).emit('student.fingerprint.web.finger', template, image)
    __utils.logger.log('Gửi ảnh chụp vân tay từ client lên web')
  }
}

module.exports = studentSocket
