const express = require("express");
const profileRouter = express.Router();
const bcrypt = require("bcrypt")
const { userAuth } = require("../middlewares/auth")
const { validateEditData } = require("../utils/validation")
const validator = require('validator')

profileRouter.get("/profile/view", userAuth, async (req, res) => {
    try {
        const { user } = req
        res.send(user)
    } catch (error) {
        console.error("Unable to get user profile - ", error)
        res.statusCode = 500
        res.send("Error getting User profile")
    }
})

profileRouter.patch("/profile/edit", userAuth, async (req, res) => {
    try {
        //validate incoming fields
        validateEditData(req.body)
        //update profile data
        const currentUserData = req.user
        Object.keys(req.body).forEach((field) => {
            currentUserData[field] = req.body[field]
        })
        await currentUserData.save()
        // send response
        res.send("Profile updated successfully")

    } catch (error) {
        console.error("Unable to get user profile - ", error)
        res.statusCode = 500
        res.send("Error updating User profile")

    }
})

profileRouter.patch("/profile/updatePassword", userAuth, async (req, res) => {
    try {
        // req -> currentPassword, updatedPassword
        const { currentPassword, updatedPassword } = req.body
        // currentPassword is same password in DB
        const currentUserData = req.user
        const isValidPassword = await currentUserData.validatePassword(currentPassword)
        console.log(isValidPassword)
        if (!isValidPassword) {
            throw new Error("Current password is incorrect")
        }
        // check if updatedPassword is strong password
        if (!validator.isStrongPassword(updatedPassword)) {
            throw new Error("Updated password is not strong")
        }
        // If Same update Password
        currentUserData.password = await bcrypt.hash(updatedPassword, 10)
        currentUserData.save()

        // send response to user
        res.send(`${currentUserData.firstName} Password Updated Successfully`)

    } catch (error) {
        console.error("Unable to update password - ", error)
        res.statusCode = 500
        res.send("Error updating User password")

    }
})
module.exports = profileRouter