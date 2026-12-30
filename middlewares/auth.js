const jwt = require("jsonwebtoken");
const { User } = require("../models/User");
const SECRET_KEY = process.env.JWT_SECRET

const adminAuth = (req, res, next) => {
    const isAuthourised = true
    if (!isAuthourised) {
        res.statusCode = 401
        res.send("Unauthourised Admin Request")
    }
    else {
        next()
    }
}
const userAuth = async (req, res, next) => {
    try {
        const { token } = req.cookies;
        if (!token) {
            throw new Error("Invalid User Request")
        }
        const decodedToken = await jwt.verify(token, SECRET_KEY)
        const { _id } = decodedToken
        const user = await User.findById(_id)
        if (!user) {
            throw new Error("Invalid User Request")
        }
        else {
            req.user = user
            next()
        }

    } catch (error) {
        console.error("Unable to authenticate user - ", error)
        res.statusCode = 500
        res.send("Error Authentication User")

    }
}
module.exports = {
    adminAuth,
    userAuth
}