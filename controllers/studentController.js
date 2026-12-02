const Student = require("../models/Student");

function getStudentData(body) {
    const { studentId, name, email, course, yearLevel } = body;
    return { studentId, name, email, course, yearLevel };
}

function getPositiveNumber(value, defaultValue, maximum) {
    const number = Number.parseInt(value, 10);
    if (!Number.isInteger(number) || number < 1) return defaultValue;
    return Math.min(number, maximum);
}

function escapeRegularExpression(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function getStudents(req, res, next) {
    try {
        const limit = getPositiveNumber(req.query.limit, 10, 100);
        const requestedPage = getPositiveNumber(req.query.page, 1, Number.MAX_SAFE_INTEGER);
        const studentId = String(req.query.studentId || "").trim();
        const filter = studentId
            ? { studentId: { $regex: escapeRegularExpression(studentId), $options: "i" } }
            : {};

        const totalStudents = await Student.countDocuments(filter);
        const totalPages = Math.max(1, Math.ceil(totalStudents / limit));
        const page = Math.min(requestedPage, totalPages);
        const students = await Student.find(filter)
            .sort({ createdAt: -1, _id: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        res.json({ students, pagination: { page, limit, totalStudents, totalPages } });
    } catch (error) {
        next(error);
    }
}

async function getStudentById(req, res, next) {
    try {
        const student = await Student.findById(req.params.id);
        if (!student) return res.status(404).json({ message: "Student not found." });
        res.json({ student });
    } catch (error) {
        next(error);
    }
}

async function createStudent(req, res, next) {
    try {
        const student = await Student.create(getStudentData(req.body));
        res.status(201).json({ message: "Student created successfully.", student });
    } catch (error) {
        next(error);
    }
}

async function updateStudent(req, res, next) {
    try {
        const student = await Student.findById(req.params.id);
        if (!student) return res.status(404).json({ message: "Student not found." });

        Object.assign(student, getStudentData(req.body));
        await student.save();
        res.json({ message: "Student updated successfully.", student });
    } catch (error) {
        next(error);
    }
}

async function deleteStudent(req, res, next) {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);
        if (!student) return res.status(404).json({ message: "Student not found." });
        res.status(204).end();
    } catch (error) {
        next(error);
    }
}

module.exports = { getStudents, getStudentById, createStudent, updateStudent, deleteStudent };
