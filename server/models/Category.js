import mongoose from "mongoose";

const CategorySchema = mongoose.Schema({
    name:{
        type:String,
    },
    sports:{
        type:[String]
    },
    slug:{
        type:String
    },
    images:{
        type:[String]
    }


})

export default mongoose.model("category",CategorySchema);