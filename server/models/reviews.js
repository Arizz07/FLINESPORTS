import mongoose from "mongoose";

const reviewSchema = mongoose.Schema({
    userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref:'users'
    },
    pr_id: {type: mongoose.Schema.Types.ObjectId, 
        ref:'products'
    },
    rating: Number,      
    comment: String,
    createdAt: {
        type: Date,
        default: Date.now
    }
})

export default mongoose.model("reviews",reviewSchema);