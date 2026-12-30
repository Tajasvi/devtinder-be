const express = require("express");
const bcrypt = require("bcrypt")
const { connectDB } = require("../config/database")
const { User } = require("../models/User")
const { validateSignupData } = require("../utils/validation")
const app = express()

app.use(express.json())
app.post("/signup", async (req, res) => {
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

app.get("/user", async (req, res) => {
    try {
        const userEmail = req.body.emailId
        console.log(userEmail)
        const user = await User.find({ emailId: userEmail })
        console.log("user", user)
        res.send(user)
    }
    catch (error) {
        console.error("Unable to get user - ", error)
        res.statusCode = 500
        res.send("Error getting User")
    }
})
app.get("/feed", async (req, res) => {
    try {
        const users = await User.find({})
        res.send(users)
    }
    catch (error) {
        console.error("Unable to get all users - ", error)
        res.statusCode = 500
        res.send("Error getting all User")
    }
})
app.patch("/user/:userId", async (req, res) => {
    try {
        const ALLOWED_EDITS = ["age", "skills", "gender"]
        const userEmailId = req.params.userId
        console.log(userEmailId)
        const userData = req.body
        const FieldsToBeEdited = Object.keys(userData)
        FieldsToBeEdited.forEach((key) => {
            if (!ALLOWED_EDITS.includes(key)) {
                throw new Error("Editing not allowed for - " + key)
            }
        })
        await User.findOneAndUpdate({ emailId: userEmailId }, userData, { runValidators: true })
        res.send("User Updated Successfully")
    }
    catch (error) {
        console.error("Unable to update user - ", error)
        res.statusCode = 500
        res.send("Error updating User")
    }
})
app.delete("/user", async (req, res) => {
    try {
        const userEmailId = req.body.userId;
        await User.findOneAndDelete({ emailId: userEmailId })
        res.send("User Deleted Successfully")
    }
    catch (error) {
        console.error("Unable to delete user - ", error)
        res.statusCode = 500
        res.send("Error deleting User")
    }

})


connectDB().then(() => {
    console.log("Connected to DB Successfully")
    app.listen(3011, () => {
        console.log("hello from server listening on port 3011")
    })
}).catch((error) => {
    console.error("DB Connection Error", error)
})