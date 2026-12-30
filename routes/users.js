const express = require("express");
const userRouter = express.Router();
const { userAuth } = require("../middlewares/auth")
const { ConnectionRequest } = require("../models/connectionRequest")
const { User } = require("../models/User")


userRouter.get("/user/requests/pending", userAuth, async (req, res) => {
    try {
        // get user id from req
        const currentUser = req.user;
        // fetch connection requests from DB with toUserId as req.user._id
        const connectionRequestsPending = await ConnectionRequest.find({
            toUserId: currentUser._id,
            status: "interested"
        }).populate("fromUserId", ["firstName", "lastName"])
        // send response
        res.json({ message: "Fetched Pending Requests", data: connectionRequestsPending })

    } catch (error) {
        console.error("Unable to get pending requests - ", error)
        res.statusCode = 500
        res.send("Error getting pending requests")
    }
})
userRouter.get("/user/connections/accepted", userAuth, async (req, res) => {
    try {
        // get current user id from request
        const currentUser = req.user
        //in the connection request collection get the connections where current user id is from user id or to useer id
        const approvedConnections = await ConnectionRequest.find({
            $or: [
                { fromUserId: currentUser._id, status: "accepted" },
                { toUserId: currentUser._id, status: "accepted" }
            ]
        }).populate("fromUserId", ["firstName", "lastName"]).populate("toUserId", ["firstName", "lastName"])
        const filteredData = approvedConnections.map((conn) => {
            if (conn.fromUserId._id.toString() === currentUser._id.toString()) {
                return conn.toUserId
            }
            else {
                return conn.fromUserId
            }
        })
        //send response 
        res.json({ "message": "Fetched Approved Connections", data: filteredData })

    } catch (error) {
        console.error("Unable to get accepted connections - ", error)
        res.statusCode = 500
        res.send("Error getting accepted connection")

    }
})

userRouter.get("/user/feed", userAuth, async (req, res) => {
    try {
        // get current logged in user from req
        const currentUser = req.user
        const page = req.query.page
        const limit = req.query.limit
        const skip = (page - 1) * limit
        // for the logged in user the feed should not have - their own details, any user in the connection request collection
        const connectionsOfUsers = await ConnectionRequest.find({
            $or: [
                { fromUserId: currentUser._id },
                { toUserId: currentUser._id }
            ]
        }).populate("fromUserId", ["firstName", "lastName"]).populate("toUserId", ["firstName", "lastName"])
        const usersToBeHidden = new Set();
        connectionsOfUsers.forEach((conn)=>{
            usersToBeHidden.add(conn.fromUserId._id)
            usersToBeHidden.add(conn.toUserId._id)
        })
        const hiddenUserDetails = await User.find({
            _id: { $nin: Array.from(usersToBeHidden)}
        }).select("-password").skip(skip).limit(limit)
        // send response 
        res.json({ message: "Current User Feed", data: hiddenUserDetails })

    } catch (error) {
        console.error("Unable to get user feed - ", error)
        res.statusCode = 500
        res.send("Error getting user feed")
    }
})

module.exports = userRouter