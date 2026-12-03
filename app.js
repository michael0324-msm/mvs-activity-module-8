const express = require("express");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const connectDatabase = require("./config/database");
const studentRoutes = require("./routes/studentRoutes");
const teacherRoutes = require("./routes/teacherRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();
const port = process.env.PORT || 3002;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public"), {
    setHeaders: (res) => res.set("Cache-Control", "no-store")
}));
app.get("/teacher", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "teacher.html"));
});
app.use("/api/students", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
}, studentRoutes);
app.use("/api/teachers", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
}, teacherRoutes);

app.use((req, res) => {
    res.status(404).json({ message: "Route not found." });
});
app.use(errorHandler);

async function startServer() {
    try {
        await connectDatabase();
        app.listen(port, () => console.log(`Student Register: http://localhost:${port}`));
    } catch (error) {
        console.error("Unable to start the application:", error.message);
        process.exit(1);
    }
}

if (require.main === module) startServer();

module.exports = app;
