import mongoose from "mongoose";

const productSchema = mongoose.Schema({
    pr_name:{
        type:String,
        required:true
    },
    price:{
        type:Number,
        required:true
    },
    description:{
        type:String
    },
    category:{
        type:String
    },
    images:{
        type:[String]

    },
    sports:{
        // type:mongoose.Schema.Types.ObjectId,
        // ref:'Category'
        type:String
    },
    salesCount:{
        type:Number,
        default:0
    },
    brand:{
        type:String
    },
    stock:{
        type:Number,
        required:true
    },
    rating:{
        type:Number,
        default:0
    },
   specs:{
        type:Object,
        default:{}
   }

})

export default mongoose.model("products",productSchema);