const Teacher = require("../models/Teacher");

function getTeacherData(body) {
    const { teacherId, name, email, course } = body;
    return { teacherId, name, email, course };
}

function getTeacherUpdateData(body) {
    const { name, email, course } = body;
    return { name, email, course };
}

function getPositiveNumber(value, defaultValue, maximum) {
    const number = Number.parseInt(value, 10);
    if (!Number.isInteger(number) || number < 1) return defaultValue;
    return Math.min(number, maximum);
}

function escapeRegularExpression(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function getTeachers(req, res, next) {
    try {
        const limit = getPositiveNumber(req.query.limit, 10, 100);
        const requestedPage = getPositiveNumber(req.query.page, 1, Number.MAX_SAFE_INTEGER);
        const teacherId = String(req.query.teacherId || "").trim();
        const filter = teacherId
            ? { teacherId: { $regex: escapeRegularExpression(teacherId), $options: "i" } }
            : {};
        const totalTeachers = await Teacher.countDocuments(filter);
        const totalPages = Math.max(1, Math.ceil(totalTeachers / limit));
        const page = Math.min(requestedPage, totalPages);
        const teachers = await Teacher.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit);
        res.json({ teachers, pagination: { page, limit, totalTeachers, totalPages } });
    } catch (error) {
        next(error);
    }
}

async function createTeacher(req, res, next) {
    try {
        const teacher = await Teacher.create(getTeacherData(req.body));
        res.status(201).json({ message: "Teacher created successfully.", teacher });
    } catch (error) {
        next(error);
    }
}

async function updateTeacher(req, res, next) {
    try {
        const teacher = await Teacher.findByIdAndUpdate(
            req.params.id,
            getTeacherUpdateData(req.body),
            { new: true, runValidators: true }
        );
        if (!teacher) return res.status(404).json({ message: "Teacher not found." });
        res.json({ message: "Teacher updated successfully.", teacher });
    } catch (error) {
        next(error);
    }
}

async function deleteTeacher(req, res, next) {
    try {
        const teacher = await Teacher.findByIdAndDelete(req.params.id);
        if (!teacher) return res.status(404).json({ message: "Teacher not found." });
        res.status(204).end();
    } catch (error) {
        next(error);
    }
}

module.exports = { getTeachers, createTeacher, updateTeacher, deleteTeacher };
