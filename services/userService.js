const baseService = require("./");
const UserModel = require("../models/userModel");

class UserService extends baseService {
    static getUserFeatures(appFeatures, user) {
        let features = [];
        if (user) {
            if (user.isAdmin) {
                appFeatures.forEach((role) => {
                    features.push(role._id);
                    if (role.childs) {
                        features = features.concat(role.childs.map((child) => child._id));
                    }
                });
            } else if (user.roles && user.roles instanceof Array) {
                user.roles.forEach((role) => {
                    features.push(...role.features);
                });
            }
        }

        return [...new Set(features)]; // Distinct array
    }

    generateAccessToken(data) {
        return __utils.jwt.encode(data, null, {
            algorithm: "HS512",
            expiresIn: 3600 * 24,
        });
    }

    generateRefreshToken(data) {
        return __utils.jwt.encode(
            {
                _: __utils.bcrypt.encrypt(data),
            },
            __config.secretKey.split("").reverse().join(""),
            {
                algorithm: "HS256",
                expiresIn: 60 * 60 * 24 * (Math.floor(Math.random() * 60) + 14),
            }
        );
    }

    getToken(req) {
        return new Promise((resolve, reject) => {
            const { _id, refreshToken } = req.body;
            if (_id && refreshToken) {
                try {
                    const _ = __utils.jwt.verify(refreshToken, __config.secretKey.split("").reverse().join(""), {
                        algorithm: "HS256",
                    });
                    if (_ && _._) {
                        let valid = __utils.bcrypt.compare(_id, _._);
                        if (valid) {
                            resolve({
                                _id: _id,
                                accessToken: this.generateAccessToken({ _id: _id }),
                            });
                        }
                    }
                    reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST });
                } catch (err) {
                    reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                }
            } else {
                reject({
                    status: __CONSTANT.STATUS_CODE.BADREQUEST,
                });
            }
        });
    }

    login(req) {
        const { email, password } = req.body;
        debugger;
        return new Promise((resolve, reject) => {
            console.log("email, password", email, password)
            if (email && password) {
                // Select user from db by email
                UserModel.findOne({ email: { $regex: email, $options: "i" }, active: true })
                    .select("+password")
                    .populate("department", "name")
                    .populate("roles")
                    .exec((err, data) => {
                        if (err) {
                            reject({
                                status: __CONSTANT.STATUS_CODE.SERVERERROR,
                            });
                        } else {
                            if (data) {
                                try {
                                    let result = __utils.bcrypt.compare(password, data.password);
                                    if (!result) {
                                        reject({
                                            status: __CONSTANT.STATUS_CODE.SERVERERROR,
                                        });
                                    } else {
                                        data.lastLogin = new Date();
                                        data.save();

                                        let features = [];
                                        if (data.roles && data.roles.length) {
                                            data.roles.forEach((item) => {
                                                if (item && item.features && item.features.length) features = features.concat(JSON.parse(JSON.stringify(item.features)));
                                            });
                                        }
                                        // Xử lý role
                                        features = Array.from(new Set(features));
                                        resolve({
                                            _id: data.id,
                                            accessToken: this.generateAccessToken({ _id: data.id }),
                                            refreshToken: this.generateRefreshToken(data.id),
                                            roles: data.roles,
                                            features,
                                        });
                                    }
                                } catch (err) {
                                    reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                                }
                            } else {
                                reject({
                                    status: __CONSTANT.STATUS_CODE.SERVERERROR,
                                });
                            }
                        }
                    });
            } else {
                reject({
                    status: __CONSTANT.STATUS_CODE.SERVERERROR,
                });
            }
        });
    }

    logout(user) {
        return new Promise((resolve) => {
            user.lastLogout = new Date();
            user.save();
            resolve();
        });
    }

    checkPassword(password, confirmPassword) {
        return new Promise((resolve, reject) => {
            const passValid = password && confirmPassword && password === confirmPassword;
            if (passValid) {
                resolve();
            } else {
                reject({ status: __CONSTANT.STATUS_CODE.CONFLICT, content: { errors: { confirmPassword: { kind: "pattern" } } } });
            }
        });
    }

    check({ _id, email, password, confirmPassword }) {
        const self = this;
        return new Promise((resolve, reject) => {
            if (email) {
                UserModel.findOne({ email: { $regex: email, $options: "i" } }).exec((err, data) => {
                    if (err) {
                        reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                    } else if (data && !data._id.equals(_id) && data.email.toLowerCase() === email.toLowerCase()) {
                        reject({ status: __CONSTANT.STATUS_CODE.CONFLICT, content: { errors: { email: { kind: "duplicate" } } } });
                    } else {
                        if (password || confirmPassword) {
                            self.checkPassword(password, confirmPassword).then(resolve, reject);
                        } else {
                            resolve();
                        }
                    }
                });
            } else {
                reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST });
            }
        });
    }

    active(req) {
        return new Promise((resolve, reject) => {
            const id = req.params.id;
            const status = req.body.active;
            if (id) {
                UserModel.findOne({ _id: id, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_ACCOUNT) }).exec((err, data) => {
                    if (err) {
                        reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                    } else if (!data) {
                        reject({ status: __CONSTANT.STATUS_CODE.NOTFOUND });
                    } else {
                        data.updatedD = new Date();
                        data.updatedU = req.user._id;
                        data.active = status;
                        data.save((err) => {
                            if (err) {
                                reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err });
                            } else {
                                const message = `Đã ${req.body.active ? "kích hoạt" : "vô hiệu hóa"} tài khoản ${data.email}.`;
                                resolve({
                                    message: message,
                                });
                            }
                        });
                    }
                });
            } else {
                reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST });
            }
        });
    }

    changePassword(req) {
        return new Promise((resolve, reject) => {
            const id = req.params.id;
            const { current, password, confirmPassword } = req.body;
            this.checkPassword(password, confirmPassword).then((_) => {
                UserModel.findById(id)
                    .select("+password")
                    .exec((err, data) => {
                        if (err) {
                            reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                        } else {
                            try {
                                if (current && !__utils.bcrypt.compare(current, data.password)) {
                                    reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err });
                                } else {
                                    const hash = __utils.bcrypt.encrypt(password);
                                    data.updatedD = new Date();
                                    data.updatedU = req.user._id;
                                    data.password = hash;
                                    data.save((err) => {
                                        if (err) {
                                            reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err });
                                        } else {
                                            resolve({
                                                message: "Đổi mật khẩu thành công.",
                                            });
                                        }
                                    });
                                }
                            } catch (err) {
                                reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err });
                            }
                        }
                    });
            }, reject);
        });
    }

    get(req) {
        return new Promise((resolve, reject) => {
            let conditions = this.checkViewAllRole(req.user, req.conditions, __CONSTANT.ROLES.VIEW_ALL_ACCOUNT);
            UserModel.find(conditions)
                .sort(req.pagination.order)
                .skip(req.pagination.skip)
                .limit(req.pagination.limit)
                .populate("updatedU", "email")
                .populate("createdU", "email")
                .populate("department", "name")
                .populate("roles", "name")
                .populate("subjects", "name")
                .exec((err, data) => {
                    if (err) {
                        reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                    } else {
                        // data = data.filter(item => !item.isAdmin)
                        UserModel.countDocuments(conditions).exec((err, total) => {
                            if (err) {
                                reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                            } else {
                                resolve(__utils.pagination(data, total, req.pagination));
                            }
                        });
                    }
                });
        });
    }

    getUserInfo(req) {
        return new Promise((resolve, reject) => {
            const { id } = req.params;
            if (id) {
                if (req.user.isAdmin || req.user._id.equals(id)) {
                    UserModel.findById(req.params.id)
                        .populate("department", "name")
                        .populate("roles")
                        .populate("subjects", "name")
                        .exec((err, data) => {
                            if (err) {
                                reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                            } else {
                                let appFeatures = __utils.getFeatures();
                                const features = data.isAdmin ? [] : UserService.getUserFeatures(appFeatures, data);

                                resolve({
                                    _id: data._id,
                                    subjects: data.subjects,
                                    department: data.department,
                                    active: data.active,
                                    email: data.email,
                                    firstN: data.firstN,
                                    lastN: data.lastN,
                                    name: data.name,
                                    isAdmin: data.isAdmin,
                                    features: features,
                                });
                            }
                        });
                } else {
                    reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED });
                }
            } else {
                reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST });
            }
        });
    }

    add(req) {
        return new Promise((resolve, reject) => {
            if (req.body) {
                this.check(req.body).then((_) => {
                    let { password } = req.body;
                    let model = new UserModel(req.body);
                    model.createdU = req.user._id;

                    try {
                        model.password = __utils.bcrypt.encrypt(password);
                        model.save((err) => {
                            if (err) {
                                reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err });
                            } else {
                                resolve({ message: "Thêm tài khoản thành công." });
                            }
                        });
                    } catch (err) {
                        reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err });
                    }
                }, reject);
            } else {
                reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST });
            }
        });
    }

    save(req) {
        return new Promise((resolve, reject) => {
            const id = req.params.id;
            if (id && req.body) {
                this.check(req.body).then((_) => {
                    UserModel.findOne({ _id: id, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_ACCOUNT) }).exec((err, data) => {
                        if (err) {
                            reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                        } else if (!data) {
                            reject({ status: __CONSTANT.STATUS_CODE.NOTFOUND });
                        } else {
                            delete req.body.isAdmin;
                            req.body.updatedD = new Date();
                            req.body.updatedU = req.user._id;
                            data.set(req.body);
                            data.save((err) => {
                                if (err) {
                                    reject({ status: __CONSTANT.STATUS_CODE.NOTALLOWED, content: err });
                                } else {
                                    resolve({ message: "Cập nhật tài khoản thành công." });
                                }
                            });
                        }
                    });
                }, reject);
            } else {
                reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST });
            }
        });
    }

    del(req) {
        return new Promise((resolve, reject) => {
            const ids = req.body;
            if (ids instanceof Array) {
                UserModel.deleteMany({ _id: ids, ...this.checkViewAllRole(req.user, {}, __CONSTANT.ROLES.VIEW_ALL_ACCOUNT) }, (err, data) => {
                    if (err) {
                        reject({ status: __CONSTANT.STATUS_CODE.SERVERERROR, content: err });
                    } else if (!data.n) {
                        reject({ status: __CONSTANT.STATUS_CODE.NOTFOUND });
                    } else {
                        resolve({ message: ids.length > 1 ? "Xóa danh sách tài khoản thành công." : "Xóa tài khoản thành công." });
                    }
                });
            } else {
                reject({ status: __CONSTANT.STATUS_CODE.BADREQUEST });
            }
        });
    }
}

module.exports = UserService;
