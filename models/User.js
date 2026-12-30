const mongoose = require("mongoose");
const { Schema, model } = mongoose
const validator = require("validator")
const jwt = require("jsonwebtoken")
const bcrypt = require("bcrypt")
const SECRET_KEY = process.env.JWT_SECRET


const userSchema = new Schema({
    firstName:{
        type: String,
        required: true,
        trim: true
    },
    lastName:{
        type: String,
        required: true,
        trim: true
    },
    emailId:{
        type: String,
        required: true,
        trim: true,
        unique: true,
        lowercase: true,
        validate: (value)=>{
            if(!validator.isEmail(value)){
                throw new Error("Invalid Email Input")
            }
        }
    },
    password:{
        type: String,
        required: true,
        trim: true,
        validate: (value)=>{
            if(!validator.isStrongPassword(value)){
                throw new Error("Invalid Passport Input")
            }
        }
    },
    age:{
        type: Number,
        min: 18
    },
    gender:{
        type: String,
        validate:(value)=>{
            if(!["male","female"].includes(value)){
                throw new Error("Invalid Gender Input")
            }
        }
    },
    skills:{
        type: [String]
    }
}, {
    timestamps: true
})
userSchema.methods.createJWT = async function(){
    const user = this
    const token = await jwt.sign({_id: user._id}, SECRET_KEY)
    return token

}
userSchema.methods.validatePassword = async function(passwordEnteredByUser){
    const user = this
    const isValidPassword = await bcrypt.compare(passwordEnteredByUser, this.password)
    return isValidPassword
}
const User = model("User", userSchema)
module.exports = {
    User
}