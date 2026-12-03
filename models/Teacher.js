const mongoose = require("mongoose");

const teacherSchema = new mongoose.Schema({
    teacherId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    course: { type: String, required: true, trim: true }
}, { timestamps: true });

module.exports = mongoose.model("Teacher", teacherSchema);
