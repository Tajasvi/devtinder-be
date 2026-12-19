const express = require("express");
const app = express()
app.listen(3011,()=>{
    console.log("hello from server listening on port 3011")
})
app.use("/admin", (request,response)=>{
    console.log(request)
    response.send("In Admin Page, Hello from server")
})
app.use("/",(request, response)=>{
    response.send("In Homepage modified, hello from server")
})