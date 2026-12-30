const express = require("express");
const requestRouter = express.Router();
const { userAuth } = require("../middlewares/auth")
const { ConnectionRequest } = require("../models/connectionRequest")
const { User } = require("../models/User")

requestRouter.post("/request/send/:status/:userId", userAuth, async (req, res) => {
    try {
        //Get the fromUserId, toUserId, status values
        const fromUser = req.user
        const fromUserId = fromUser._id
        const toUserId = req.params.userId
        const status = req.params.status
        const ALLOWED_STATUS_UPDATES = ["interested", "ignored"]
        //Validate if toUserId is valid existing Id
        const toUser = await User.findById(toUserId)
        if (!toUser) {
            throw new Error("Invalid To User Id")
        }
        //Check if status is interested and ignored only
        if (!ALLOWED_STATUS_UPDATES.includes(status)) {
            throw new Error("Invalid Status Update")
        }
        //Check if incoming connection request already exists
        const existingConnReq = await ConnectionRequest.findOne(
            {
                $or:
                    [
                        { fromUserId, toUserId },
                        { fromUserId: toUserId, toUserId: fromUserId }

                    ]
            }
        )
        if (existingConnReq) {
            throw new Error("A Connection Request Already Exists")
        }
        //check if from and to user id are same
        if (fromUserId.equals(toUserId)) {
            throw new Error("From and To User Id cannot be same")
        }

        //Save them in the Connection Request Collection
        const connectionRequest = new ConnectionRequest({
            fromUserId,
            toUserId,
            status
        })
        await connectionRequest.save()
        res.send(`User ${fromUser.firstName} sent a connection request to user ${toUser.firstName} and the current status is ${status}`)
    } catch (error) {
        console.error("Unable to send connection request - ", error)
        res.statusCode = 500
        res.send("Error sending connection request")
    }

})

requestRouter.post("/request/review/:status/:requestId", userAuth, async (req, res) => {
    try {
        // get requestId, Status from params
        const { status, requestId } = req.params
        // get current user details from req
        const currentUser = req.user
        // get the connectionRequest details from request id
        // check if currentUser ID is same as the toUserId in connection request
        const connectionRequest = await ConnectionRequest.findOne({
            _id: requestId,
            toUserId: currentUser._id,
            status: "interested"
        })
        if (!connectionRequest) {
            throw new Error("Invalid Connection Request Updation")
        }
        //if yes update status
        connectionRequest.status = status
        await connectionRequest.save()
        //send response to user
        res.send("Connection Request updated Successfully")

    } catch (error) {
        console.error("Unable to update connection request - ", error)
        res.statusCode = 500
        res.send("Error Updating connection request")

    }
})
module.exports = requestRouter