const moment = require("moment");
const baseService = require("./");
const SessionModel = require("../models/sessionModel");
const StudentModel = require("../models/studentModel");
const ExamModel = require("../models/examModel");
const UserModel = require("../models/userModel");
const DeviceModel = require("../models/deviceModel");
const ExcelService = require("../services/excelService");
const studentService = require("./studentService");

class sessionService extends baseService {
    prepareCreateOrUpdateData(data, dateFormat) {
        return new Promise((resolve, reject) => {
            ExamModel.findById(data.exam)
                .populate("subject")
                .populate("structure")
                .lean()
                .exec((err, exam) => {
                    if (err) {
                        reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                    } else {
                        data.exam = exam;
                        data.subject = exam.subject;
                        UserModel.find({ _id: { $in: data.teachers } })
                            .select("-roles -logs -isAdmin -active")
                            .populate("subjects")
                            .populate("department")
                            .lean()
                            .exec((err, teachers) => {
                                if (err) {
                                    reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                                } else {
                                    data.teachers = teachers.map((item) => ({
                                        ...item,
                                        name: `${item.firstN} ${item.lastN}`,
                                    }));
                                    StudentModel.find({ code: { $in: data.students.map((item) => item.code) } })
                                        .lean()
                                        .exec((err, students) => {
                                            if (err) {
                                                reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                                            } else {
                                                data.students = students;
                                                data.examD = moment(data.examD, dateFormat);
                                                // finally, can insert
                                                resolve(data);
                                            }
                                        });
                                }
                            });
                    }
                });
        });
    }

    get(req) {
        return new Promise((resolve, reject) => {
            let conditions = this.checkViewAllRole(req.user, req.conditions, __CONSTANT.ROLES.VIEW_ALL_SESSION);
            SessionModel.find(conditions)
                .sort(req.pagination.order)
                .skip(req.pagination.skip)
                .limit(req.pagination.limit)
                .populate("updatedU", "email")
                .populate("createdU", "email")
                .populate({
                    path: "students.device",
                    model: DeviceModel,
                })
                .lean()
                .exec((err, data) => {
                    if (err) {
                        reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                    } else {
                        SessionModel.countDocuments(conditions).exec((err, total) => {
                            if (err) {
                                reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                            } else {
                                data = data.map((item) => {
                                    item.state = __utils.object(__CONSTANT.EXAMSTATE).findById(item.state);
                                    return item;
                                });
                                resolve(__utils.pagination(data, total, req.pagination));
                            }
                        });
                    }
                });
        });
    }

    add(req) {
        return new Promise((resolve, reject) => {
            if (req.body) {
                let body = req.body;
                let insert = (_) => {
                    this.prepareCreateOrUpdateData(body, req.query["dateFormat"]).then((data) => {
                        let model = new SessionModel(data);
                        model.createdU = req.user._id;
                        model.save((err) => {
                            if (err) {
                                reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err });
                            } else {
                                resolve({ message: "Thêm ca thi thành công." });
                            }
                        });
                    }, reject);
                };

                // eslint-disable-next-line new-cap
                const StudentService = new studentService();
                req.body = body.students;
                StudentService.add(req).then(insert, insert);
            } else {
                reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST });
            }
        });
    }

    save(req) {
        return new Promise((resolve, reject) => {
            const id = req.params.id;
            if (id && req.body) {
                SessionModel.findOne({ _id: id, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_SESSION) }).exec((err, model) => {
                    if (err) {
                        reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                    } else if (!model) {
                        reject({ status: __CONSTANT.STATUS_CODE.NOTFOUND });
                    } else {
                        if (model.state === __CONSTANT.EXAMSTATE.WAIT._id) {
                            let body = req.body;
                            let update = (_) => {
                                this.prepareCreateOrUpdateData(body, req.query["dateFormat"]).then((data) => {
                                    delete data.state;
                                    model.set(data);
                                    model.updatedU = req.user._id;
                                    model.updatedD = new Date();
                                    model.save((err) => {
                                        if (err) {
                                            reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err });
                                        } else {
                                            resolve({ message: "Cập nhật ca thi thành công." });
                                        }
                                    });
                                }, reject);
                            };

                            // eslint-disable-next-line new-cap
                            const StudentService = new studentService();
                            req.body = body.students;
                            StudentService.add(req).then(update, update);
                        } else {
                            reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: "Chỉ được phép chỉnh sửa ca thi đang chờ thi." });
                        }
                    }
                });
            } else {
                reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST });
            }
        });
    }

    del(req) {
        return new Promise((resolve, reject) => {
            const ids = req.body;
            if (ids instanceof Array) {
                SessionModel.deleteMany({ _id: ids, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_SESSION) }, (err, data) => {
                    if (err) {
                        reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                    } else {
                        resolve({ message: ids.length > 1 ? "Xóa danh sách ca thi thành công." : "Xóa ca thi thành công." });
                    }
                });
            } else {
                reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST });
            }
        });
    }

    generateExamForStudent(session, student, index) {
        let questions = __utils.mixArray(Object.assign([], session.exam.questions)).map((item) => {
            item.answers = __utils.mixArray(item.answers);
            return item;
        });
        student.exam = {
            code: `${session.exam.code}_${index + 1}`,
            questions: questions,
        };

        if (__instanceOfSocket && session.id) {
            __instanceOfSocket.to(session.id).emit(`session.student.web.exam.start`);
        }
        //
        if (student.uuid && __instanceOfSocket) {
            __instanceOfSocket.to(student.socketId).emit(`session.student.web.exam.start.${student.uuid}`);
        }
    }

    calculateScoresForStudent(session, student) {
        let total = 0;
        student.exam.questions.forEach((question) => {
            let multichoice = question.answers.filter((item) => item.isRight).length > 1;
            let isRight = false;
            if (multichoice) {
                isRight = question.answers.filter((item) => item.isRight).every((item) => item.isRight && item.checked);
            } else {
                let onlyOneAnswerChecked = question.answers.filter((item) => item.checked).length === 1;
                isRight = onlyOneAnswerChecked && question.answers.filter((item) => item.isRight && item.checked).length === 1;
            }

            if (isRight) {
                let key = session.exam.structure.advanceMode ? question.chapter.toString() + "_" + question.level : question.level;
                let scores = session.exam.structure.settings[key].scores / session.exam.structure.settings[key].quantity;
                console.log(scores);
                total += scores;
            }
        });
        student.scores = total;
        //
        if (student.uuid && __instanceOfSocket) {
            __instanceOfSocket.to(student.socketId).emit(`session.student.web.exam.reload.${student.uuid}`);
        }
    }

    /**
     * Mô tả :
     * @param session: Ca thi đang thi
     * @param  student: Thông tin sinh viên, toàn bộ đang thi
     * Created by: Nguyễn Văn Nguyên - 605636
     * Created date: 08/08/2025
     */
    updateAnswer(req) {
        return new Promise((resolve, reject) => {
            const { sessionId, studentCode, exam, byHand } = req.body;
            SessionModel.findOne({ _id: sessionId }).exec((err, data) => {
                if (err) {
                    return resolve(false);
                }
                if (data && data.students) {
                    const studentModelIndex = data.students.findIndex((item) => {
                        return item.code === Number(studentCode);
                    });
                    if (studentModelIndex > -1) {
                        data.students[studentModelIndex].exam = exam;
                        data.markModified("students");
                        data.save(async (err) => {
                            if (err) {
                                return resolve(false);
                            }
                            if (byHand) {
                                this.calculateScoresForStudent(data, data.students[studentModelIndex]);
                                exam.isEnd = true;
                                data.students[studentModelIndex].exam = exam;
                                data.markModified("students");
                                data.save(async (err) => {
                                    if (err) {
                                        return resolve(false);
                                    }
                                    return resolve(true);
                                });
                            } else {
                                return resolve(true);
                            }
                        });
                    }
                } else {
                    return resolve(false);
                }
            });
        });
    }

    changeState(req) {
        return new Promise((resolve, reject) => {
            const id = req.params.id;
            const { state } = req.body;
            if (id && state) {
                SessionModel.findOne({ _id: id, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_SESSION) }).exec((err, data) => {
                    if (err) {
                        reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                    } else if (!data) {
                        reject({ status: __CONSTANT.STATUS_CODE.NOTFOUND });
                    } else {
                        DeviceModel.findOne({ _id: { $in: data.students.map((item) => item.device).filter((item) => item) } }).exec((err, device) => {
                            if (err) {
                                reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                            } else {
                                data.state = state;
                                data.updatedD = new Date();
                                data.updatedU = req.user._id;
                                let message = "";
                                switch (state) {
                                    case __CONSTANT.EXAMSTATE.PREPARE._id:
                                        message = "Trạng thái ca thi chuyển sang Chuẩn bị.";
                                        break;
                                    case __CONSTANT.EXAMSTATE.DOING._id:
                                        // Sinh đề cho từng sinh viên
                                        data.students.forEach((student, index) => {
                                            if (student.approved) {
                                                this.generateExamForStudent(data, student, index);
                                            }
                                        });
                                        data.startedD = new Date();
                                        data.socketRoom = device ? device.room : undefined;
                                        data.markModified("students");
                                        message = "Trạng thái ca thi chuyển sang Đang thi.";
                                        break;
                                    case __CONSTANT.EXAMSTATE.COMPLETE._id:
                                        data.students.forEach((student) => {
                                            if (student.approved) {
                                                this.calculateScoresForStudent(data, student);
                                            }
                                        });
                                        data.markModified("students");
                                        DeviceModel.updateMany({ _id: { $in: data.students.filter((item) => item.device).map((item) => item.device) } }, { available: true }).exec();
                                        message = "Trạng thái ca thi chuyển sang Hoàn thành.";
                                        break;
                                    case __CONSTANT.EXAMSTATE.DELETED._id:
                                        message = "Trạng thái ca thi chuyển sang Đã xóa.";
                                        break;
                                }
                                if (message) {
                                    data.save((err) => {
                                        if (err) {
                                            reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err });
                                        } else {
                                            SessionModel.findOne({ _id: id, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_SESSION) })
                                                .populate("updatedU", "email")
                                                .populate("createdU", "email")
                                                .lean()
                                                .exec((err, data) => {
                                                    if (err) {
                                                        reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err });
                                                    } else {
                                                        data.state = __utils.object(__CONSTANT.EXAMSTATE).findById(data.state);
                                                        resolve({ item: data, message: message });
                                                    }
                                                });
                                        }
                                    });
                                }
                            }
                        });
                    }
                });
            } else {
                reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST });
            }
        });
    }

    getSessionRoom(req) {
        return new Promise((resolve, reject) => {
            const { room } = req.params;
            if (room) {
                DeviceModel.find({ room: room })
                    .lean()
                    .exec((err, data) => {
                        if (err) {
                            reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err });
                        } else {
                            resolve({
                                all: data,
                                online: data.filter((item) => item.live),
                                offline: data.filter((item) => !item.live),
                            });
                        }
                    });
            } else {
                reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST });
            }
        });
    }

    /**
     * Mô tả : Cho nhiều sinh viên vào phòng thi cùng lúc
     * Created by: Nguyễn Văn Nguyên - 605636
     * Created date: 15/08/2025
     */
    approveMultipleStudent(req) {
        return new Promise((resolve, reject) => {
            debugger;
            const { id, studentIds, isApprove } = req.body;
            if (id && studentIds && studentIds.length) {
                SessionModel.findOne({ _id: id, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_SESSION) }).exec((err, data) => {
                    if (err) {
                        reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                    } else if (!data) {
                        reject({ status: __CONSTANT.STATUS_CODE.NOTFOUND });
                    } else {
                        let students = data.students.filter((item) => studentIds.includes(item._id.toString()));

                        if (students && students.length) {
                            students.forEach((student) => {
                                student.approved = isApprove ? isApprove : false;
                                student.token = {
                                    jwt: __utils.jwt.encode(
                                        {
                                            student: student._id,
                                            session: data._id,
                                        },
                                        this.secret
                                    ),
                                };
                            });
                            data.markModified("students");

                            data.save((err) => {
                                if (err) {
                                    reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                                } else {
                                    resolve({
                                        data: true,
                                    });
                                }
                            });
                        } else {
                            reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST });
                        }
                    }
                });
            } else {
                reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST });
            }
        });
    }

    approveStudent(req) {
        return new Promise((resolve, reject) => {
            const { id, studentId } = req.params;
            const { room } = req.body;
            if (id && studentId && room) {
                DeviceModel.find({ room: room, live: true, available: true }).exec((err, devices) => {
                    if (err) {
                        reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                    } else {
                        SessionModel.findOne({ _id: id, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_SESSION) }).exec((err, data) => {
                            if (err) {
                                reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                            } else if (!data) {
                                reject({ status: __CONSTANT.STATUS_CODE.NOTFOUND });
                            } else {
                                let device = devices[parseInt(Math.random() * devices.length)];
                                let student = data.students.find((item) => item._id.equals(studentId));

                                if (student) {
                                    if (device) {
                                        student.device = device._id;
                                    }
                                    student.approved = true;
                                    student.token = {
                                        jwt: __utils.jwt.encode(
                                            {
                                                student: student._id,
                                                session: data._id,
                                            },
                                            this.secret
                                        ),
                                    };
                                    data.markModified("students");

                                    data.save((err) => {
                                        if (err) {
                                            reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                                        } else if (device) {
                                            device.available = false;
                                            device.save((err) => {
                                                if (err) {
                                                    reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                                                } else {
                                                    if (__instanceOfSocket) {
                                                        __instanceOfSocket.emit(`session.student.client.exam.approve.${device.mac}`, student.token.jwt);
                                                    }
                                                    resolve({
                                                        item: {
                                                            ...student,
                                                            device: device,
                                                        },
                                                        message: `Sinh viên ${student.firstN} ${student.lastN} sẽ ngồi máy ${device.name}`,
                                                    });
                                                }
                                            });
                                        } else {
                                            resolve({
                                                item: student,
                                                message: {
                                                    content: "Không còn máy để chỉ định cho sinh viên, giảng viên tự sắp xếp",
                                                    type: "warning",
                                                },
                                            });
                                        }
                                    });
                                } else {
                                    reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST });
                                }
                            }
                        });
                    }
                });
            } else {
                reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST });
            }
        });
    }

    kickStudent(req) {
        return new Promise((resolve, reject) => {
            const { id, studentId } = req.params;
            if (id && studentId) {
                SessionModel.findOne({ _id: id, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_SESSION) }).exec((err, data) => {
                    if (err) {
                        reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                    } else if (!data) {
                        reject({ status: __CONSTANT.STATUS_CODE.NOTFOUND });
                    } else {
                        let studentIndex = data.students.findIndex((item) => item._id.equals(studentId));
                        if (studentIndex > -1) {
                            let student = data.students[studentIndex];
                            let device = student.device;
                            data.students[studentIndex] = {
                                _id: student._id,
                                code: student.code,
                                firstN: student.firstN,
                                lastN: student.lastN,
                                classN: student.classN,
                            };
                            data.markModified("students");

                            data.save((err) => {
                                if (err) {
                                    reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                                } else {
                                    let result = {
                                        item: student,
                                        message: `Sinh viên ${student.firstN} ${student.lastN} đã được chuyển sang danh sách đợi`,
                                    };

                                    if (device) {
                                        DeviceModel.updateOne({ _id: device }, { available: true }).exec((err) => {
                                            if (err) {
                                                reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                                            } else {
                                                resolve(result);
                                            }
                                        });
                                    } else {
                                        resolve(result);
                                    }
                                }
                            });
                        } else {
                            reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST });
                        }
                    }
                });
            } else {
                reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST });
            }
        });
    }

    verifyStudentWeb(req) {
        return new Promise((resolve, reject) => {
            const { token, uuid } = req.body;
            if (token) {
                const plaint = __utils.jwt.decode(token);
                if (plaint && plaint.student && plaint.session) {
                    SessionModel.findById(plaint.session).exec((err, data) => {
                        if (err) {
                            reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                        } else if (!data) {
                            reject({ status: __CONSTANT.STATUS_CODE.NOTFOUND });
                        } else {
                            let student = data.students.find((item) => item._id.equals(plaint.student));
                            if (student && student.approved && student.token.jwt === token && !student.token.webApproved) {
                                student.token.webApproved = true;
                                student.uuid = uuid;
                                data.markModified("students");
                                data.save((err) => {
                                    if (err) {
                                        reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                                    } else {
                                        resolve({
                                            uuid: uuid,
                                            session: plaint.session.split("").reverse().join(""),
                                        });
                                    }
                                });
                            } else {
                                reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED });
                            }
                        }
                    });
                } else {
                    reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST });
                }
            } else {
                reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST });
            }
        });
    }

    /**
     * Mô tả : Lấy thông tin ca thi từ mã sinh viên và ca thi
     * Created by: Nguyễn Văn Nguyên - 605636
     * Created date: 06/08/2025
     */
    async getSessionInfo(req) {
        const { sessionCode, studentCode } = req.body;
        if (sessionCode && studentCode) {
            // Thực hiện tìm những ca thi đang ở trạng thái điểm danh
            const sessiones = await SessionModel.where({ $or: [{ state: __CONSTANT.EXAMSTATE.PREPARE._id }, { state: __CONSTANT.EXAMSTATE.DOING._id }, { state: __CONSTANT.EXAMSTATE.COMPLETE._id }] });
            if (sessiones && sessiones.length) {
                // Nếu tồn tại thì thực hiện loop để kiểm tra xem id nào đang khớp
                let session = sessiones.find((item) => {
                    return item.id.substr(item.id.length - 6).toLowerCase() === sessionCode.toLowerCase();
                });

                // Nếu tồn tại ca thi, thì thực hiện kiểm tra xem có sinh viên được duyể trong đây hay là không?
                if (session && session.students && session.students.length) {
                    session = JSON.parse(JSON.stringify(session));
                    const students = session.students;
                    const hasStudentApprove = students.find((item) => {
                        return item.code === Number(studentCode) && item.approved;
                    });
                    // Nếu có sinh viên, thì thực hiện trả về kết quả
                    if (hasStudentApprove) {
                        session.state = __utils.object(__CONSTANT.EXAMSTATE).findById(session.state);
                        return {
                            student: hasStudentApprove,
                            session,
                        };
                    }
                }
            }
        }
        return null;
    }

    extendTime(req) {
        return new Promise((resolve, reject) => {
            const { id } = req.params;
            const { time } = req.body;
            if (id && time) {
                SessionModel.findOne({ _id: id, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_SESSION) }).exec((err, data) => {
                    if (err) {
                        reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                    } else if (!data) {
                        reject({ status: __CONSTANT.STATUS_CODE.NOTFOUND });
                    } else {
                        data.exam.structure.time += time;
                        data.markModified("exam");
                        data.save((err) => {
                            if (err) {
                                reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                            } else {
                                let message = `Ca thi đã được cộng thêm ${time} phút`;
                                resolve({
                                    message: message,
                                });
                                __instanceOfSocket.to(data.socketRoom).emit("session.student.web.message", message);
                                __instanceOfSocket.to(data.socketRoom).emit("session.student.web.reload");
                            }
                        });
                    }
                });
            } else {
                reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST });
            }
        });
    }

    /**
     * Mô tả : Sinh file điểm cho sinh viên khi kết thúc ca thi
     * Created by: Nguyễn Văn Nguyên - 605636
     * Created date: 19/08/2025
     */
    exportStudentPoint(req) {
        const { sessionId } = req.body;
        return new Promise(async (resolve, reject) => {
            try {
                let uFile = new ExcelService();

                // Cần tìm ca thi
                const data = await SessionModel.findById(sessionId);
                if (data && data.students && data.students.length) {
                    const dataStudentAll = [];
                    data.students = data.students.forEach((item, index) => {
                        dataStudentAll.push({
                            order: index + 1,
                            classN: item.classN,
                            code: item.code,
                            firstN: item.firstN,
                            lastN: item.lastN,
                            scores: item.scores,
                        });
                    });
                    const a = uFile.createFile(dataStudentAll, data);
                    resolve(a);
                }
            } catch (error) {
                console.log(error);
                resolve(error);
            }
        });
    }
}

module.exports = sessionService;
