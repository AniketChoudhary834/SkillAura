import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name : {
        type:String,
        required:true,
        trim:true
    },
    email : {
        type:String,
        required:true,
        unique:true,
        lowercase:true
    },
    password : {
        type:String,
        required:true
    },
    role : {
        type:String,
        enum:["student","instructor"],
        default:"student"
    },
    refreshToken : {
        type : String,
        default : null
    }
});


export default mongoose.model("User",userSchema);