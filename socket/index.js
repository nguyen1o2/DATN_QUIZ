const io = require("socket.io");

module.exports = (server) => {
  global.__instanceOfSocket = io(server);

  global.__instanceOfSocket.on("connection", (socket) => {
    socket.on("room.join", async (room) => {
      // gán studentCode vào socket để tiện quản lý
      socket.studentCode = room.studentCode;

      // khi socket disconnect
      socket.on("disconnect", async function () {
        if (room && Array.isArray(room.allStudent)) {
          room.allStudent = room.allStudent.filter(
            (item) => item !== socket.studentCode
          );
        }
        socket.to(room.room).emit("room.student.disconnect", room);
      });

      // join room
      socket.join(room.room);
      const socketId = socket.id;

      // báo cho client là đã join thành công
      global.__instanceOfSocket
        .to(`${socketId}`)
        .emit("room.join.accept", room);

      // nếu có studentCode thì cập nhật danh sách
      if (room.studentCode && room.studentCode.toString().length) {
        const socketsAll = await global.__instanceOfSocket
          .in(room.room)
          .fetchSockets();

        let allStudentCode = socketsAll
          .map((item) => item.studentCode)
          .filter((code) => code && code.toString().length);

        room.allStudent = allStudentCode;

        socket.to(room.room).emit("room.join.student.accept", room);
      } else {
        // nếu không có studentCode thì đảm bảo vẫn khởi tạo mảng
        room.allStudent = room.allStudent || [];
      }
    });

    // eslint-disable-next-line no-unused-vars
    let session = new (require("./sessionSocket"))(socket);
    // eslint-disable-next-line no-unused-vars
    let student = new (require("./studentSocket"))(socket);
  });
};
