/**
 * Created by NguyenNV on 12/07/2025.
 */

global.__config = {
    secretKey: "DSEQuizSystem",
    db: {
        uri: "mongodb://localhost:27017/",
        name: "QuizSystem",
        user: "",
        password: "",
    },
    port: 3000,
    socketPort: 3002,
    viewUrl: ["http://localhost:3001", "http://localhost:8080"],
    ssl: false,
    host: "",
    basePath: "",
    apiBasePath: "/api",
    logger: {
        log: false,
        error: true, // log error
        request: false, // log request
    },
    excel: {
        cell: {
            preKey: "quiz_data_",
            preKeyMaster: "quiz_data_master_",
        },
    },
    user: {
        features: [
            {
                _id: __CONSTANT.ROLES.VIEW_STATISTIC,
                label: "Xem thống kê",
            },
            {
                _id: __CONSTANT.ROLES.VIEW_ROLE,
                label: "Xem danh sách quyền",
                childs: [
                    {
                        _id: __CONSTANT.ROLES.VIEW_ALL_ROLE,
                        label: "Xem tất cả",
                    },
                    {
                        _id: __CONSTANT.ROLES.EDIT_ROLE,
                        label: "Thêm và sửa",
                    },
                    {
                        _id: __CONSTANT.ROLES.DEL_ROLE,
                        label: "Xóa",
                    },
                ],
            },
            {
                _id: __CONSTANT.ROLES.VIEW_ACCOUNT,
                label: "Xem danh sách tài khoản",
                childs: [
                    {
                        _id: __CONSTANT.ROLES.VIEW_ALL_ACCOUNT,
                        label: "Xem tất cả",
                    },
                    {
                        _id: __CONSTANT.ROLES.EDIT_ACCOUNT,
                        label: "Thêm và sửa",
                    },
                    {
                        _id: __CONSTANT.ROLES.DEL_ACCOUNT,
                        label: "Xóa",
                    },
                    {
                        _id: __CONSTANT.ROLES.ACTIVE_ACCOUNT,
                        label: "Vô hiệu hóa/kích hoạt",
                    },
                    {
                        _id: __CONSTANT.ROLES.CHANGE_ACCOUNT_PASSWORD,
                        label: "Đổi mật khẩu",
                    },
                ],
            },
            {
                _id: __CONSTANT.ROLES.VIEW_DEPARTMENT,
                label: "Xem danh sách bộ môn",
                childs: [
                    {
                        _id: __CONSTANT.ROLES.VIEW_ALL_DEPARTMENT,
                        label: "Xem tất cả",
                    },
                    {
                        _id: __CONSTANT.ROLES.EDIT_DEPARTMENT,
                        label: "Thêm và sửa",
                    },
                    {
                        _id: __CONSTANT.ROLES.DEL_DEPARTMENT,
                        label: "Xóa",
                    },
                ],
            },
            {
                _id: __CONSTANT.ROLES.VIEW_SUBJECT,
                label: "Xem danh sách môn học",
                childs: [
                    {
                        _id: __CONSTANT.ROLES.VIEW_ALL_SUBJECT,
                        label: "Xem tất cả",
                    },
                    {
                        _id: __CONSTANT.ROLES.EDIT_SUBJECT,
                        label: "Thêm và sửa",
                    },
                    {
                        _id: __CONSTANT.ROLES.DEL_SUBJECT,
                        label: "Xóa",
                    },
                ],
            },
            {
                _id: __CONSTANT.ROLES.VIEW_QUESTION,
                label: "Xem danh sách câu hỏi",
                childs: [
                    {
                        _id: __CONSTANT.ROLES.VIEW_ALL_QUESTION,
                        label: "Xem tất cả",
                    },
                    {
                        _id: __CONSTANT.ROLES.EDIT_QUESTION,
                        label: "Thêm và sửa",
                    },
                    {
                        _id: __CONSTANT.ROLES.DEL_QUESTION,
                        label: "Xóa",
                    },
                    {
                        _id: __CONSTANT.ROLES.APPROVE_QUESTION,
                        label: "Duyệt",
                    },
                ],
            },
            {
                _id: __CONSTANT.ROLES.VIEW_STRUCTURE,
                label: "Xem danh sách cấu trúc đề thi",
                childs: [
                    {
                        _id: __CONSTANT.ROLES.VIEW_ALL_STRUCTURE,
                        label: "Xem tất cả",
                    },
                    {
                        _id: __CONSTANT.ROLES.EDIT_STRUCTURE,
                        label: "Thêm và sửa",
                    },
                    {
                        _id: __CONSTANT.ROLES.DEL_STRUCTURE,
                        label: "Xóa",
                    },
                    {
                        _id: __CONSTANT.ROLES.APPROVE_STRUCTURE,
                        label: "Duyệt",
                    },
                ],
            },
            {
                _id: __CONSTANT.ROLES.VIEW_EXAM,
                label: "Xem danh sách đề thi",
                childs: [
                    {
                        _id: __CONSTANT.ROLES.VIEW_ALL_EXAM,
                        label: "Xem tất cả",
                    },
                    {
                        _id: __CONSTANT.ROLES.EDIT_EXAM,
                        label: "Thêm và sửa",
                    },
                    {
                        _id: __CONSTANT.ROLES.DEL_EXAM,
                        label: "Xóa",
                    },
                ],
            },
            {
                _id: __CONSTANT.ROLES.VIEW_SESSION,
                label: "Xem danh sách ca thi",
                childs: [
                    {
                        _id: __CONSTANT.ROLES.VIEW_ALL_SESSION,
                        label: "Xem tất cả",
                    },
                    {
                        _id: __CONSTANT.ROLES.MANAGE_SESSION,
                        label: "Điều hành",
                    },
                    {
                        _id: __CONSTANT.ROLES.EDIT_SESSION,
                        label: "Thêm và sửa",
                    },
                    {
                        _id: __CONSTANT.ROLES.DEL_SESSION,
                        label: "Xóa",
                    },
                ],
            },
            {
                _id: __CONSTANT.ROLES.VIEW_STUDENT,
                label: "Xem danh sách sinh viên",
                childs: [
                    {
                        _id: __CONSTANT.ROLES.VIEW_ALL_STUDENT,
                        label: "Xem tất cả",
                    },
                    {
                        _id: __CONSTANT.ROLES.EDIT_STUDENT,
                        label: "Thêm và sửa",
                    },
                    {
                        _id: __CONSTANT.ROLES.DEL_STUDENT,
                        label: "Xóa",
                    },
                    {
                        _id: __CONSTANT.ROLES.REGIST_FINGER,
                        label: "Cài đặt vân tay",
                    },
                ],
            },
            {
                _id: __CONSTANT.ROLES.SYSTEM_CONFIG,
                label: "Cấu hình hệ thống",
            },
        ],
    },
};
