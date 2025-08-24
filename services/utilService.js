/**
 * Created by NguyenNV on 12/07/2025.
 */
const winston = require("winston");
const DailyRotateFile = require("winston-daily-rotate-file");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const loggerLevels = {
    levels: {
        error: 0,
        info: 1,
        request: 2,
    },
    colors: {
        error: "red",
        info: "green",
        request: "blue",
    },
};

const logger = winston.createLogger({
    levels: loggerLevels.levels,
    level: "request",
    format: winston.format.combine(
        winston.format.timestamp({
            format: "YYYY-MM-DD HH:mm:ss",
        }),
        winston.format.splat(),
        winston.format.errors({ stack: true }),
        winston.format.printf(({ level, message, timestamp }) => {
            return `${timestamp} [${level.toUpperCase()}]: ${message}`;
        })
    ),
    transports: [
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize({
                    all: true,
                    colors: loggerLevels.colors,
                })
            ),
        }),
        new DailyRotateFile({
            filename: "logs/%DATE%.log",
            datePattern: "YYYYMMDD",
        }),
    ],
});

global.__utils = {
    logger: {
        log: (info) => {
            if (__config.logger.log) {
                if (typeof info === "object") {
                    logger.info("%j", info);
                } else {
                    logger.info(info);
                }
            }
        },
        error: (err) => {
            if (__config.logger.error) {
                if (typeof err === "object") {
                    logger.error("%o", err);
                } else {
                    logger.error(err);
                }
            }
        },
        request: (req, res, next) => {
            let start = new Date();
            const resJson = res.json.bind(res);
            res.json = (json) => {
                json = {
                    status: res.statusCode,
                    data: json,
                };

                if (__config.logger.request) {
                    // Log header, url, query, body, method from req
                    // Log header, responseTime, status, body from res
                    let duration = new Date() - start;
                    let info = {
                        request: {
                            ip: req.ip,
                            method: req.method,
                            url: req.originalUrl,
                            header: req.header,
                            cookies: req.cookies,
                            query: req.query,
                            body: req.body,
                            user: req.user,
                            conditions: req.conditions,
                            pagination: req.pagination,
                        },
                        response: {
                            status: res.statusCode,
                            duration: duration,
                            header: res.header,
                            body: json,
                        },
                    };
                    logger.log("request", "%j", info);
                }

                resJson(json);
            };

            res.sendStatus = (status) => {
                res.status(status);
                res.json();
            };

            next();
        },
    },
    getBaseUrl: (includeBasePath = true) => `${__config.ssl ? "https" : "http"}://${__config.host}${__config.port ? ":" + __config.port : ""}${includeBasePath ? __config.basePath : ""}`,
    mixArray: (source) => {
        let newList = [];
        while (source.length) {
            let removedIndex = parseInt(Math.random() * source.length);
            newList.push(...source.splice(removedIndex, 1));
        }
        return newList;
    },
    object: (object) => {
        let toArray = (key) => {
            let t = object;
            let arr = [];
            for (let k in t) {
                if (typeof t[k] !== "function") {
                    if (typeof t[k] === "object" && key) {
                        arr.push(t[k][key]);
                    } else {
                        arr.push(t[k]);
                    }
                }
            }
            return arr;
        };
        let findById = (id) => {
            let t = object;
            for (let k in t) {
                if (t[k] instanceof Object && t[k]._id === id) {
                    return t[k];
                }
            }

            return null;
        };

        return {
            toArray,
            findById,
        };
    },
    findFeatureByIDs: (ids) => {
        let features = __utils.getFeatures();
        let data = [];

        for (let i = 0; i < features.length; i++) {
            if (ids.indexOf(features[i]._id) !== -1) {
                if (features[i].childs) {
                    features[i].childs = features[i].childs.filter((child) => ids.indexOf(child._id) !== -1);
                }

                data.push(features[i]);
            }
        }
        return data;
    },
    pagination: (arr = [], total, settings) => {
        return {
            pagination: {
                page: settings.page + 1, // -1 ở paging.js cần +1 để về số cũ
                limit: settings.limit,
                start: settings.skip + 1,
                end: Math.min(settings.skip + settings.limit, total),
                total: total,
            },
            items: arr,
        };
    },
    jwt: {
        encode: (data, key, opts) => jwt.sign(data, key || __config.secretKey, opts),
        verify: (data, key, opts) => jwt.verify(data, key || __config.secretKey, opts),
        decode: (data, opts) => jwt.decode(data, opts),
    },
    bcrypt: {
        encrypt: (data) => bcrypt.hashSync(data, __CONSTANT.SALTLENGTH),
        compare: (data, hash) => bcrypt.compareSync(data, hash),
    },
    encryptFeatures: (features = []) => {
        // features.forEach(feature => {
        //   // feature._id = __utils.bcrypt.encrypt(feature._id)
        //   delete feature.target
        //
        //   if (feature.childs) {
        //     feature.childs.forEach(child => {
        //       // child._id = __utils.bcrypt.encrypt(child._id)
        //       delete child.target
        //     })
        //   }
        // })
    },
    decryptFeatures: (hash) => {
        const features = __utils.getFeatures();
        for (let i = 0; i < features.length; i++) {
            let feature = features[i];
            let result = __utils.bcrypt.compare(feature._id, hash);
            if (!result) {
                for (let j = 0; j < feature.childs.length; j++) {
                    let child = feature.childs[j];
                    result = __utils.bcrypt.compare(child._id, hash);

                    if (result) return child;
                }
            }

            if (result) return feature;
        }
    },
    getFeatures: (_) => {
        return JSON.parse(JSON.stringify(__config.user.features));
    },
    generateSecret: (length) => {
        let result = "";
        let characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        let charactersLength = characters.length;
        for (let i = 0; i < length; i++) {
            result += characters.charAt(Math.floor(Math.random() * charactersLength));
        }
        return result;
    },
    /**
     * Mô tả : Format chuỗi theo replace
     * Created by: Nguyễn Văn Nguyên - 605636
     * Created date: 22/08/2025
     */
    formatText(template, ...args) {
        for (let index = 0; index < args.length; index++) {
            const element = args[index];
            const textRegex = `\\{${index}\\}`;
            const regex = new RegExp(textRegex, "gi");
            template = template.replace(regex, element);
        }
        return template;
    },

    /**
     * Mô tả : Fomat date
     * @return
     * Created by: Nguyễn Văn Nguyên - 605636
     * Created date: 22/08/2025
     */
    formatDate(date, formatDate = "d/m/y h:i:s") {
        if (typeof date !== "object") return date;
        if (!date) return "";
        const day = date.getDate() < 10 ? `0${date.getDate().toString()}` : date.getDate().toString();
        const month = date.getMonth() + 1 < 10 ? `0${(date.getMonth() + 1).toString()}` : (date.getMonth() + 1).toString();
        const year = date.getFullYear().toString();
        const hour = date.getHours().toString();
        const minutes = date.getMinutes().toString();
        const second = date.getSeconds().toString();

        formatDate = formatDate.replace("d", day);
        formatDate = formatDate.replace("m", month);
        formatDate = formatDate.replace("y", year);
        formatDate = formatDate.replace("h", hour);
        formatDate = formatDate.replace("i", minutes);
        formatDate = formatDate.replace("s", second);

        return formatDate;
    },
};
