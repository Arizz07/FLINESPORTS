import mongoose from "mongoose";

const userSchema = mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        unique:true,
        lowercase:true,
        trim:true
    },
    phone:{
        type:String,
        required:true,
        unique:true,
        trim:true
    },
    password:{
        type:String,
        required:true,
    },
    role:{
        type:String,
        default:"user"
    },
    address:[{
       fullname:{type:String, required:true },
       phone: {type : String, required:true},
       line1 : {type : String, required: true},
       line2 : { type : String},
       city : { type : String, required : true},
       state : { type : String, required : true},
       pincode : {type : String, required : true},
       isDefault : { type : Boolean, default : false}
    }],
    resetPasswordToken:String,
    resetPasswordTokenExpires:Date,
    createdAt:{
        type:Date,
        default:Date.now
    }
})

export default mongoose.model("users",userSchema);