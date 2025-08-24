/**
 * Created by NguyenNV on 12/08/2025.
 */
const appController = require("./");
const auth = require("../middlewares/auth");
const SessionService = require("../services/sessionService");

class sessionController extends appController {
    constructor(router) {
        super();
        super._service = new SessionService();

        if (router) {
            router.get("/", auth.valid([__CONSTANT.ROLES.VIEW_SESSION]), this.base("get"));

            router.post("/", auth.valid([__CONSTANT.ROLES.EDIT_SESSION]), this.base("add"));

            router.put("/:id", auth.valid([__CONSTANT.ROLES.EDIT_SESSION]), this.base("save"));

            router.delete("/", auth.valid([__CONSTANT.ROLES.DEL_SESSION]), this.base("del"));

            router.put("/:id/state", auth.valid([__CONSTANT.ROLES.MANAGE_SESSION]), this.base("changeState"));

            router.get("/room/:room", auth.valid([__CONSTANT.ROLES.MANAGE_SESSION]), this.base("getSessionRoom"));

            router.put("/:id/students/:studentId/approve", auth.valid([__CONSTANT.ROLES.MANAGE_SESSION]), this.base("approveStudent"));

            router.put("/students/approve", auth.valid([__CONSTANT.ROLES.MANAGE_SESSION]), this.base("approveMultipleStudent"));

            router.put("/:id/students/:studentId/kick", auth.valid([__CONSTANT.ROLES.MANAGE_SESSION]), this.base("kickStudent"));

            router.put("/:id/time", auth.valid([__CONSTANT.ROLES.MANAGE_SESSION]), this.base("extendTime"));

            // For student web
            router.post("/verify", this.base("verifyStudentWeb"));
            router.post("/info", this.base("getSessionInfo"));
            router.post("/update", this.base("updateAnswer"));
            router.post("/point", this.base("exportStudentPoint"));
        }
    }
}

module.exports = sessionController;
