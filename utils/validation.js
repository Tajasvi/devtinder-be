const validator = require('validator')
const validateSignupData = (signupData) => {
    const { firstName, lastName, emailId, password } = signupData
    if(!firstName || !lastName){
        throw new Error("Invalid Name Input")
    }
    if(!emailId || !validator.isEmail(emailId)){
        throw new Error("Invalid Email Input")
    }
    if(!password || !validator.isStrongPassword(password)){
        throw new Error("Invalid Password Input")
    }
}
const validateEditData = (editData) => {
    const ALLOWED_EDITS = ["firstName", "lastName", "age", "gender", "skills"]
    let isValidEditData = true
    Object.keys(editData).forEach((field)=>{
        if(!ALLOWED_EDITS.includes(field)){
            throw new Error("Invalid Edit Data")
        }
    })
    return isValidEditData
}

module.exports = {
    validateSignupData,
    validateEditData
}