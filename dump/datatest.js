const mongoose = require('mongoose');

const UserModel = require('../models/userModel');
const SubjectModel = require('../models/subjectModel');
const RoleModel = require('../models/roleModel');
const DepartmentModel = require('../models/departmentModel');

async function connectToDatabase() {
    try {
        await mongoose.connect('mongodb://localhost:27017/QuizSystem', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('Kết nối đến MongoDB thành công!');
    } catch (error) {
        console.error('Lỗi kết nối đến MongoDB:', error);
    }
}


async function insertInitialData() {
    try {
        // Dữ liệu cho Department
        const departmentData = [
            { name: 'Công nghệ thông tin' },
            { name: 'Khoa học dữ liệu' },
        ];

        const departments = await DepartmentModel.insertMany(departmentData);
        console.log('Departments đã được thêm:', departments);

        // Dữ liệu cho Role
        const roleData = [
            { name: 'Admin', features: ['create_user', 'delete_user', 'view_reports'] },
            { name: 'User', features: ['view_dashboard', 'update_profile'] },
        ];

        const roles = await RoleModel.insertMany(roleData);
        console.log('Roles đã được thêm:', roles);

        // Dữ liệu cho Subject
        const subjectData = [
            {
                code: 'CS101',
                name: 'Nhập môn lập trình',
                credits: 3,
                chapters: [{ name: 'Chương 1' }, { name: 'Chương 2' }]
            },
            {
                code: 'DS201',
                name: 'Khoa học dữ liệu cơ bản',
                credits: 4,
                chapters: [{ name: 'Chương 1' }, { name: 'Chương 2' }, { name: 'Chương 3' }]
            },
        ];

        const subjects = await SubjectModel.insertMany(subjectData);
        console.log('Subjects đã được thêm:', subjects);

        // Dữ liệu cho User
        const userData = [
            {
                email: 'admin@vnua.edu.vn',
                password: '$2b$10$DM7ZrxUd6oXUkaBnRBQ/7u8qS3UbpN5orJ1smUeMidSvvn1HG.8ny', // Mật khẩu đã mã hóa
                firstN: 'Admin',
                lastN: 'User',
                department: departments[0]._id, // Lấy ObjectId từ department
                roles: [roles[0]._id], // Lấy ObjectId từ role
                active: true,
                isAdmin: true,
            },
            {
                email: 'user@example.com',
                password: '$2b$10$DM7ZrxUd6oXUkaBnRBQ/7u8qS3UbpN5orJ1smUeMidSvvn1HG.8ny', // Mật khẩu đã mã hóa
                firstN: 'Regular',
                lastN: 'User',
                department: departments[1]._id, // Lấy ObjectId từ department
                roles: [roles[1]._id], // Lấy ObjectId từ role
                active: true,
                isAdmin: false,
            },
        ];

        const users = await UserModel.insertMany(userData);
        console.log('Users đã được thêm:', users);
    } catch (error) {
        console.error('Lỗi khi thêm dữ liệu:', error);
    }
}

(async () => {
    await connectToDatabase();
    await insertInitialData();
})();