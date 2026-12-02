const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
    studentId: { type: String, required: true, unique: true, sparse: true, trim: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    course: { type: String, required: true },
    yearLevel: { type: Number, required: true, min: 1, max: 4 }
}, { timestamps: true });

module.exports = mongoose.model("Student", studentSchema);
