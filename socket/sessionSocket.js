const DeviceModel = require('../models/deviceModel')
const SessionModel = require('../models/sessionModel')
const auth = require('../middlewares/auth')
const baseService = require('../services')

class sessionSocket extends baseService {
    constructor(socket) {
        super();

        this.setStudentClient = this.setStudentClient.bind(this);
        this.setTeacherClient = this.setTeacherClient.bind(this);
        this.setTeacherWeb = this.setTeacherWeb.bind(this);
        this.socket = socket;
        console.log("a");

        socket.on("disconnecting", this.onDisconnecting.bind(this));

        // Teacher client
        socket.on("session.teacher.client.device", this.receiveTeacherClientDevice.bind(this));
        // Teacher web

        // Student client
        socket.on("session.student.client.room.find", this.studentFindRoom.bind(this));
        socket.on("session.student.client.device", this.receiveStudentClientDevice.bind(this));
        socket.on("session.student.client.confirm", this.studentClientConfirm.bind(this));
        // Student web
        socket.on("session.student.web.confirm", this.studentWebConfirm.bind(this));
        socket.on("session.student.web.info.get", this.studentWebGetSessionInfo.bind(this));
        socket.on("session.student.web.question.check", this.studentCheckQuestion.bind(this));

        // New verion
        socket.on("teacher.start.session", this.startSessionByTeacher.bind(this));
        socket.on("teacher.end.session", this.endSessionByTeacher.bind(this));
    }

    /**
     * Mô tả : Sự kiên giảng viên bắt đầu ca thi
     * Created by: Nguyễn Văn Nguyên - 605636
     * Created date: 11/08/2025
     */
    startSessionByTeacher(room) {
        // Giáo viên bắt đầu ca thi, sinh viên đang ở hàng chờ sẽ tự động vào
        
        if (this.socket) this.socket.to(room).emit("teacher.start.session.confirm");
    }

    endSessionByTeacher(room) {
      console.log("teacher.end.session.confirm");
      console.log(this.socket);
      console.log("room", room);
        if (this.socket) this.socket.to(room).emit("teacher.end.session.confirm");
    }

    setTeacherClient(room, ip, name, mac) {
        this.isTeacherWeb = false;
        this.isTeacherClient = true;
        this.isStudentClient = false;
        this.room = room;
        this.ip = ip;
        this.name = name;
        this.mac = mac;
    }

    setTeacherWeb(room) {
        this.isTeacherWeb = true;
        this.isTeacherClient = false;
        this.isStudentClient = false;
        this.room = room;
    }

    setStudentClient(room, ip, name, mac) {
        this.isTeacherWeb = false;
        this.isTeacherClient = false;
        this.isStudentClient = true;
        this.room = room;
        this.ip = ip;
        this.name = name;
        this.mac = mac;
    }

    onDisconnecting() {
        console.log("");
    }

    receiveTeacherClientDevice(room, hostIp, hostName, hostMac, ip, name, mac) {
        this.setTeacherClient(room, hostIp, hostName, hostMac);
        let data = {
            room: room,
            hostIp: hostIp,
            hostName: hostName,
            hostMac: hostMac,
            ip: ip,
            name: name,
            mac: mac,
            live: false,
            available: true,
        };
        DeviceModel.updateOne({ mac: { $regex: mac, $options: "i" } }, data, { upsert: true, setDefaultsOnInsert: true }, (err) => {
            if (err) {
                __utils.logger.error(err);
            } else {
                __utils.logger.log(`Ping student client ${name}, ${ip}, ${mac} to check it live`);
                __instanceOfSocket.emit(`session.student.client.device.ping.${mac}`, room);
                __utils.logger.log(`Ping to teacher web to update room ${room} info`);
                this.socket.to(room).emit("session.room.change", room);
            }
        });
    }

    studentFindRoom(ip, name, mac) {
        this.setStudentClient(null, ip, name, mac);
        DeviceModel.findOne({ mac: { $regex: mac, $options: "i" } }).exec((err, data) => {
            if (err) {
                __utils.logger.error(err);
            } else if (!data) {
                __instanceOfSocket.emit("session.teacher.client.device.miss", ip);
                __utils.logger.log(`Student device ${name}, ${ip}, ${mac} not exist, ping teacher device to check`);
            } else {
                data.ip = ip;
                data.name = name;
                data.save();

                __instanceOfSocket.emit(`session.student.client.device.ping.${mac}`, data.room);
                __utils.logger.log(`Room for student device ${name}, ${ip}, ${mac} exist, ping back to send room id ${data.room}`);
            }
        });
    }

    receiveStudentClientDevice(room, ip, name, mac) {
        this.setStudentClient(room, ip, name, mac);
        DeviceModel.findOne({ mac: { $regex: mac, $options: "i" } }).exec((err, device) => {
            if (err) {
                __utils.logger.error(err);
            } else if (!device) {
                this.socket.to(room).emit("session.teacher.client.device.miss", ip);
                __utils.logger.log(`Student device ${name}, ${ip}, ${mac} not exist, ping teacher device to check`);
            } else {
                device.socketId = this.socket.id;
                device.ip = ip;
                device.name = name;
                device.mac = mac;
                device.live = true;

                device.save((err) => {
                    if (err) {
                        __utils.logger.error(err);
                    } else {
                        // Device's online now
                        __utils.logger.log(`Ping to teacher web to update room ${room} info`);
                        this.socket.to(room).emit("session.room.change", room);
                    }
                });
            }
        });
    }

    studentClientConfirm(room, ip, name, mac, uuid, token) {
        this.setStudentClient(room, ip, name, mac);
        if (token) {
            const plaint = __utils.jwt.decode(token);
            if (plaint && plaint.student && plaint.session) {
                SessionModel.findById(plaint.session).exec((err, data) => {
                    if (err) {
                        __utils.logger.error(err);
                    } else if (!data) {
                        __utils.logger.log(`Student client confirm student enter a browser but session ${plaint.session} not exist`);
                    } else {
                        let student = data.students.find((item) => item._id.equals(plaint.student));
                        if (student && student.approved && student.token.jwt === token && !student.token.clientApproved) {
                            student.token.clientApproved = true;
                            student.uuid = uuid;
                            data.markModified("students");
                            data.save((err) => {
                                if (err) {
                                    __utils.logger.error(err);
                                } else {
                                    __instanceOfSocket.emit(`session.student.web.accept.${uuid}`);
                                }
                            });
                        } else {
                            __utils.logger.log(`Student client confirm student enter a browser but already confirmed`);
                        }
                    }
                });
            }
        }
    }

    studentWebConfirm(session, uuid) {
        if (session && uuid) {
            session = session.split("").reverse().join("");
            SessionModel.findById(session).exec((err, data) => {
                if (err) {
                    __utils.logger.error(err);
                } else if (!data) {
                    __utils.logger.log(`Student web confirm student login but session ${session} not exist`);
                } else {
                    let student = data.students.find((item) => item.uuid && item.uuid === uuid);
                    if (student && student.approved && student.token.webApproved) {
                        student.socketId = this.socket.id;
                        data.markModified("students");
                        data.save((err) => {
                            if (err) {
                                __utils.logger.error(err);
                            } else {
                                this.socket.emit(`session.student.web.accept.${uuid}`);
                            }
                        });
                    } else {
                        __utils.logger.log(`Student web confirm student login but student not exist`);
                    }
                }
            });
        }
    }

    studentWebGetSessionInfo(session, uuid) {
        if (session && uuid) {
            session = session.split("").reverse().join("");
            SessionModel.findById(session).exec((err, data) => {
                if (err) {
                    __utils.logger.error(err);
                } else if (!data) {
                    __utils.logger.log(`Student web get info but session ${session} not exist`);
                } else {
                    let student = data.students.find((item) => item.uuid && item.uuid === uuid);
                    if (student && student.approved && student.token.clientApproved && student.token.webApproved && this.socket.id === student.socketId) {
                        if (data.socketRoom) {
                            this.socket.join(data.socketRoom);
                        }
                        this.socket.emit("session.student.web.info.receive", {
                            subject: {
                                name: data.subject.name,
                                code: data.subject.code,
                                credits: data.subject.credits,
                            },
                            examD: data.examD,
                            examRoom: data.examRoom,
                            group: data.group,
                            semester: data.semester,
                            schoolYear: data.schoolYear,
                            exam: {
                                time: data.exam.structure.time,
                                code: student.exam ? student.exam.code : undefined,
                                total: Object.keys(data.exam.structure.settings)
                                    .map((key) => data.exam.structure.settings[key].quantity || 0)
                                    .reduce((a, b) => a + b, 0),
                                questions: !student.exam
                                    ? []
                                    : student.exam.questions.map((item) => {
                                          return {
                                              _id: item._id,
                                              content: item.content,
                                              text: item.text,
                                              multichoice: item.answers.filter((item) => item.isRight).length > 1,
                                              answers: item.answers.map((item) => ({
                                                  _id: item._id,
                                                  content: item.content,
                                                  text: item.text,
                                                  checked: !!item.checked,
                                              })),
                                          };
                                      }),
                            },
                            state: data.state,
                            student: {
                                code: student.code,
                                firstN: student.firstN,
                                lastN: student.lastN,
                                classN: student.classN,
                                scores: student.scores,
                            },
                            timeLeft: data.startedD ? data.exam.structure.time * 60000 - (new Date().getTime() - data.startedD.getTime()) : 0,
                        });
                    } else {
                        __utils.logger.log(`Student web get session info but student not exist`);
                    }
                }
            });
        }
    }

    studentCheckQuestion(session, uuid, questionInfo) {
        if (session && uuid) {
            session = session.split("").reverse().join("");
            SessionModel.findById(session).exec((err, data) => {
                if (err) {
                    __utils.logger.error(err);
                } else if (!data) {
                    __utils.logger.log(`Student web check question but session ${session} not exist`);
                } else {
                    let student = data.students.find((item) => item.uuid && item.uuid === uuid);
                    if (student && student.approved && student.token.clientApproved && student.token.webApproved && this.socket.id === student.socketId) {
                        let question = student.exam.questions.find((item) => item._id.equals(questionInfo._id));
                        if (question) {
                            question.answers = question.answers.map((item) => {
                                let answerInfo = questionInfo.answers.find((answer) => item._id.equals(answer._id));
                                return {
                                    ...item,
                                    checked: answerInfo ? answerInfo.checked : item.checked,
                                };
                            });
                            data.markModified("students");
                            data.save();
                        }
                    } else {
                        __utils.logger.log(`Student web check question but student not exist`);
                    }
                }
            });
        }
    }
}

module.exports = sessionSocket
