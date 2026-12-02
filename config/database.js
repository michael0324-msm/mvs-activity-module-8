const mongoose = require("mongoose");

async function connectDatabase() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected successfully.");
    console.log(`Database location: ${mongoose.connection.host}/${mongoose.connection.name}`);
}

module.exports = connectDatabase;
