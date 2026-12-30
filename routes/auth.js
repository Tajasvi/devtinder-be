const express = require("express");
const bcrypt = require("bcrypt")
const authRouter = express.Router();
const { User } = require("../models/User")
const { validateSignupData } = require("../utils/validation")

authRouter.post("/signup", async (req, res) => {
    try {
        const userData = req.body
        validateSignupData(userData)
        const { firstName, lastName, emailId, password } = userData
        const encryptedPassword = await bcrypt.hash(password, 10)

        const user = new User({
            firstName,
            lastName,
            emailId,
            password: encryptedPassword
        })
        await user.save()
        res.send("User Added Successfully - " + userData.firstName)
    } catch (error) {
        console.error("Unable to add user - ", error)
        res.statusCode = 500
        res.send("Error Adding User")
    }
})
authRouter.post("/login", async (req, res) => {
    try {
        const { emailId, password } = req.body
        const user = await User.findOne({ emailId })
        if (!user) {
            throw new Error("User not found")
        }
        const isValidPassword = await user.validatePassword(password)
        if (isValidPassword) {
            const token = await user.createJWT()
            res.cookie("token", token)
            res.send("Login Successful");
        }
        else {
            throw new Error("Invalid Credentials")
        }
    }
    catch (error) {
        console.error("Unable to login user - ", error)
        res.statusCode = 500
        res.send("Error to login User - " + error)
    }

})

authRouter.post("/logout", (req, res)=>{
    res.cookie("token", null, {
        expires: new Date()
    })
    res.send("Logout is successful")
})

module.exports = authRouter