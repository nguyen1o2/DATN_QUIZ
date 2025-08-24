const xlsx = require("xlsx");
const fs = require("fs");

class ExcelHelper {
    constructor(source, type) {
        this.getDataByPatternFile = this.getDataByPatternFile.bind(this);
        if (source) {
            switch (type) {
                case __CONSTANT.EXCELREADERTYPE.FILE:
                    if (fs.existsSync(source) && fs.lstatSync(source).isFile()) {
                        this.workbook = xlsx.readFile(source);
                    }
                    break;
                case __CONSTANT.EXCELREADERTYPE.STREAM:
                    this.workbook = xlsx.read(source, { type: "buffer" });
                    break;
            }
        }
    }

    /**
     * Mô tả : Tạo file excel
     * Created by: Nguyễn Văn Nguyên - 605636
     * Created date: 19/08/2025
     */
    createFile(students, session) {
        const patternFile = __CONSTANT.FILE.PATTERN.STUDENTFORMSESSIONPOINT;
        if (fs.existsSync(patternFile) && fs.lstatSync(patternFile).isFile()) {
            const pWorkbook = xlsx.readFile(patternFile);
            const preKey = __config.excel.cell.preKey;
            const preKeyMaster = __config.excel.cell.preKeyMaster;
            this.workbook = xlsx.read(patternFile, { type: "buffer" });
            debugger;
            if (pWorkbook && preKey) {
                let first_sheet_name = pWorkbook.SheetNames[0];
                let pSheet = pWorkbook.Sheets[first_sheet_name];

                // Lấy vị trí định nghĩa hàng đầu tiên của sinh viên
                let fisrtRow = 0;
                let endRow = 0;

                // Mảng này chứa dữ liệu đánh dầu vị trí bản ghi đầy tiên cần loop để hiển thị thông tin
                let arrayVariable = [
                    {
                        row: 0, // Vị trí dòng
                        column: "A", //Kí tự cột
                        code: "code", //Trường tương ứng trong dữ liệu
                    },
                ];
                arrayVariable = [];
                for (const k in pSheet) {
                    // Thời giểm này thực hiện thay các dữ liệu master
                    if (pSheet[k] && pSheet[k].hasOwnProperty("w") && pSheet[k].w.includes(preKeyMaster)) {
                      debugger
                        if (pSheet && pSheet[k] && pSheet[k].w.includes(__CONSTANT.MASTERPOINT.SEMESTER)) {
                          const semester = session.semester;
                          const schoolYear = session.schoolYear;
                          pSheet[k] = { v: __utils.formatText(__CONSTANT.MASTERPOINTTEXT.SEMESTER, semester, schoolYear) };
                          continue;
                        }

                        if (pSheet && pSheet[k] && pSheet[k].w.includes(__CONSTANT.MASTERPOINT.DATE)) {
                          const date = __utils.formatDate(new Date(session.examD), "d/m/y");
                          pSheet[k] = { v: __utils.formatText(__CONSTANT.MASTERPOINTTEXT.DATE, date) };
                          continue;
                        }

                        if (pSheet && pSheet[k] && pSheet[k].w.includes(__CONSTANT.MASTERPOINT.GROUP)) {
                          const code = session && session.subject && session.subject.code ? session.subject.code : '';
                          const childGroup = session && session.subject && session.subject.childGroup ? session.subject.childGroup : "";
                          const group = session && session.group ? session.group : "";
                          pSheet[k] = { v: __utils.formatText(__CONSTANT.MASTERPOINTTEXT.GROUP, code, childGroup, group) };
                          continue;
                        }

                        if (pSheet && pSheet[k] && pSheet[k].w.includes(__CONSTANT.MASTERPOINT.ROOM)) {
                          pSheet[k] = { v: __utils.formatText(__CONSTANT.MASTERPOINTTEXT.ROOM, session.examRoom) };
                          continue;
                        }

                        if (pSheet && pSheet[k] && pSheet[k].w.includes(__CONSTANT.MASTERPOINT.TIME)) {
                          const time = session && session.exam && session.exam.structure && session.exam.structure.time ?session.exam.structure.time : '0';
                          pSheet[k] = { v: __utils.formatText(__CONSTANT.MASTERPOINTTEXT.TIME, time) };
                          continue;
                        }

                        if (pSheet && pSheet[k] && pSheet[k].w.includes(__CONSTANT.MASTERPOINT.STUDENTS_COUNT)) {
                          pSheet[k] = { v: __utils.formatText(__CONSTANT.MASTERPOINTTEXT.STUDENTS_COUNT, students.length) };
                          continue;
                        }

                    }

                    // Xác định các cột cần thêm dữ liệu
                    if (pSheet[k] && pSheet[k].hasOwnProperty("w") && pSheet[k].w.startsWith(preKey)) {
                        fisrtRow = Number(k.substr(1));
                        arrayVariable.push({
                            row: fisrtRow,
                            column: k.substr(0, 1),
                            code: pSheet[k].w.substr(preKey.length),
                        });
                    }
                }

                // Nếu lớn hơn 0 thì sẽ thực hiện tiếp
                if (fisrtRow) {
                    for (const k in pSheet) {
                        const numberSuffix = k.substr(1);
                        const textPrefix = k.substr(0, 1);
                        if (Number(k.substr(1)) > fisrtRow) {
                            pSheet[`${textPrefix}${Number(numberSuffix) + Number(students.length)}`] = JSON.parse(JSON.stringify(pSheet[k]));
                            pSheet[k].v = "";
                            // Xử lý xóa những đoạn merge cột trong mẫu :(
                            pSheet["!merges"] = pSheet["!merges"].filter((item) => {
                                return item.s.r !== numberSuffix - 1;
                            });
                            endRow = Number(numberSuffix) - 1;
                        }
                    }

                    // Tính toán khoảng row mà excel có
                    const arrayRange = pSheet["!ref"].split(":");
                    if (arrayRange && arrayRange[1]) {
                        arrayRange[1] = `${arrayRange[1].substr(0, 1)}${endRow + students.length}`;
                    }
                    pSheet["!ref"] = arrayRange.join(":");
                    // Đẩy toàn bộ các dòng phía dưới xuống cùng file exel
                }

                // Build thông tin sinh viên
                for (let index = 0; index < students.length; index++) {
                    const student = students[index];
                    arrayVariable.forEach((item) => {
                        if (student.hasOwnProperty(item.code)) {
                            const indexStudent = item.column + item.row;
                            pSheet[indexStudent] = {
                                v: student[item.code],
                            };
                        }
                    });
                    arrayVariable.forEach((item) => (item.row += 1));
                }
            }
            // var ws = xlsx.utils.json_to_sheet(xlsx.utils.sheet_to_json(pWorkbook.Sheets.Sheet1));
            // const ws = xlsx.utils.json_to_sheet(data);
            // const wb = xlsx.utils.book_new();
            // xlsx.utils.book_append_sheet(wb, ws, "Sheet 1");
            const out = xlsx.write(pWorkbook, { type: "base64" });
            return out;
        }
    }

    getDataByPatternFile(patternFile) {
        const parsedData = [];
        if (this.workbook) {
            if (fs.existsSync(patternFile) && fs.lstatSync(patternFile).isFile()) {
                const pWorkbook = xlsx.readFile(patternFile);
                const preKey = __config.excel.cell.preKey;
                if (pWorkbook && preKey) {
                    const pSheet = pWorkbook.Sheets[pWorkbook.SheetNames[0]];
                    const sheet = this.workbook.Sheets[this.workbook.SheetNames[0]];

                    if (pSheet) {
                        // parse info from pattern file
                        const parsedInfo = {
                            cols: [],
                            startRow: 0,
                        };

                        for (const k in pSheet) {
                            if (pSheet[k] && pSheet[k].hasOwnProperty("w") && pSheet[k].w.startsWith(preKey)) {
                                if (!parsedInfo.startRow) {
                                    parsedInfo.startRow = parseInt(k.match(/\d+/)[0]);
                                }
                                parsedInfo.cols.push({
                                    property: pSheet[k].w.replace(preKey, ""),
                                    col: k.replace(parsedInfo.startRow, ""),
                                });
                            }
                        }

                        for (let i = parsedInfo.startRow; ; i++) {
                            const obj = {};
                            let breakable = false;
                            parsedInfo.cols.forEach((col) => {
                                if (sheet.hasOwnProperty(col.col + i)) {
                                    if (sheet[col.col + i].hasOwnProperty("v") && sheet[col.col + i].v) {
                                        obj[col.property] = sheet[col.col + i].v;
                                    }
                                } else {
                                    breakable = true;
                                }
                            });

                            if (breakable || !Object.keys(obj).length) {
                                break;
                            } else {
                                parsedData.push(obj);
                            }
                        }
                    } else {
                        __utils.logger.log("pSheet undefined");
                    }
                } else {
                    __utils.logger.log("preKey undefined");
                }
            } else {
                __utils.logger.log("Pattern file path not exist");
            }
        } else {
            __utils.logger.log("Workbook undefined");
        }

        return parsedData;
    }
}

module.exports = ExcelHelper;
