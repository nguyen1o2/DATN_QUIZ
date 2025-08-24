/**
 * Created by NguyenNV on 12/07/2025.
 */
const constant = {
    STATUS_CODE: {
        OK: 200,
        BADREQUEST: 400,
        UNAUTHORIZED: 401,
        FORBIDDEN: 403,
        NOTFOUND: 404,
        NOTALLOWED: 405,
        CONFLICT: 409,
        SERVERERROR: 500,
    },
    LEVELS: {
        EASY: {
            _id: 1,
            name: "Dễ",
        },
        MEDIUM: {
            _id: 2,
            name: "Trung bình",
        },
        HARD: {
            _id: 3,
            name: "Khó",
        },
    },
    EXAMSTATE: {
        DELETED: {
            _id: 1,
            name: "Đã xóa",
        },
        WAIT: {
            _id: 2,
            name: "Chờ thi",
        },
        PREPARE: {
            _id: 3,
            name: "Chuẩn bị",
        },
        DOING: {
            _id: 4,
            name: "Đang thi",
        },
        COMPLETE: {
            _id: 5,
            name: "Hoàn thành",
        },
    },
    FILE: {
        PATTERN: {
            STUDENTFORMSESSION: __basedir + "/files/pattern/StudentForm_Session.xlsx",
            STUDENTFORMSESSIONPOINT: __basedir + "/files/pattern/StudentForm_Session_Point.xlsx",
            STUDENTFORMSTUDENT: __basedir + "/files/pattern/StudentForm_Student.xlsx",
        },
    },
    EXCELREADERTYPE: {
        FILE: 0,
        STREAM: 1,
    },
    SALTLENGTH: 10,
    MASTERPOINT: {
        SEMESTER: "quiz_data_master_semester",
        DATE: "quiz_data_master_date",
        GROUP: "quiz_data_master_group",
        ROOM: "quiz_data_master_room",
        TIME: "quiz_data_master_time",
        STUDENTS_COUNT: "quiz_data_master_students",
    },
    MASTERPOINTTEXT: {
        SEMESTER: "Học kỳ {0} - Năm học {1}",
        DATE: "Ngày thi: {0}",
        GROUP: "Mã môn học/ ghép thi/tổ thi: {0}/{1}/{2}",
        ROOM: "Phòng thi: {0}",
        TIME: "Thời gian: {0}",
        STUDENTS_COUNT: "Số sinh viên  trong danh sách: {0}",
    },
    ROLES: {
        ANONYMOUS: "ANONYMOUS",
        VIEW_STATISTIC: "VIEW_STATISTIC",

        VIEW_ROLE: "VIEW_ROLE",
        VIEW_ALL_ROLE: "VIEW_ALL_ROLE",
        EDIT_ROLE: "EDIT_ROLE",
        DEL_ROLE: "DEL_ROLE",

        VIEW_ACCOUNT: "VIEW_ACCOUNT",
        VIEW_ALL_ACCOUNT: "VIEW_ALL_ACCOUNT",
        EDIT_ACCOUNT: "EDIT_ACCOUNT",
        DEL_ACCOUNT: "DEL_ACCOUNT",
        ACTIVE_ACCOUNT: "ACTIVE_ACCOUNT",
        CHANGE_ACCOUNT_PASSWORD: "CHANGE_ACCOUNT_PASSWORD",

        VIEW_DEPARTMENT: "VIEW_DEPARTMENT",
        VIEW_ALL_DEPARTMENT: "VIEW_ALL_DEPARTMENT",
        EDIT_DEPARTMENT: "EDIT_DEPARTMENT",
        DEL_DEPARTMENT: "DEL_DEPARTMENT",

        VIEW_SUBJECT: "VIEW_SUBJECT",
        VIEW_ALL_SUBJECT: "VIEW_ALL_SUBJECT",
        EDIT_SUBJECT: "EDIT_SUBJECT",
        DEL_SUBJECT: "DEL_SUBJECT",

        VIEW_QUESTION: "VIEW_QUESTION",
        VIEW_ALL_QUESTION: "VIEW_ALL_QUESTION",
        EDIT_QUESTION: "EDIT_QUESTION",
        DEL_QUESTION: "DEL_QUESTION",
        APPROVE_QUESTION: "APPROVE_QUESTION",

        VIEW_STRUCTURE: "VIEW_STRUCTURE",
        VIEW_ALL_STRUCTURE: "VIEW_ALL_STRUCTURE",
        EDIT_STRUCTURE: "EDIT_STRUCTURE",
        DEL_STRUCTURE: "DEL_STRUCTURE",
        APPROVE_STRUCTURE: "APPROVE_STRUCTURE",

        VIEW_EXAM: "VIEW_EXAM",
        VIEW_ALL_EXAM: "VIEW_ALL_EXAM",
        EDIT_EXAM: "EDIT_EXAM",
        DEL_EXAM: "DEL_EXAM",

        VIEW_SESSION: "VIEW_SESSION",
        VIEW_ALL_SESSION: "VIEW_ALL_SESSION",
        MANAGE_SESSION: "MANAGE_SESSION",
        EDIT_SESSION: "EDIT_SESSION",
        DEL_SESSION: "DEL_SESSION",

        VIEW_STUDENT: "VIEW_STUDENT",
        VIEW_ALL_STUDENT: "VIEW_ALL_STUDENT",
        EDIT_STUDENT: "EDIT_STUDENT",
        REGIST_FINGER: "REGIST_FINGER",
        DEL_STUDENT: "DEL_STUDENT",

        SYSTEM_CONFIG: "SYSTEM_CONFIG",
    },
};

global.__CONSTANT = constant;
