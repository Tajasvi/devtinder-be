require("dotenv").config();
const mongoose = require("mongoose");
const DB_CONN_STRING = process.env.DB_CONNECTION_SECRET

const connectDB = async (params) =>{
    await mongoose.connect(DB_CONN_STRING)
}

module.exports = {
    connectDB
}