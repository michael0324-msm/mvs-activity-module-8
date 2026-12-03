const express = require("express");
const teacherController = require("../controllers/teacherController");

const router = express.Router();

router.route("/")
    .get(teacherController.getTeachers)
    .post(teacherController.createTeacher);

router.route("/:id")
    .put(teacherController.updateTeacher)
    .delete(teacherController.deleteTeacher);

module.exports = router;
