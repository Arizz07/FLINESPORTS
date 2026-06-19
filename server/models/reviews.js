import mongoose from "mongoose";

const reviewSchema = mongoose.Schema({
    userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref:'User'
    },
    pr_id: {type: mongoose.Schema.Types.ObjectId, 
        ref:'Product'
    },
    rating: Number,      
    comment: String,
    createdAt: Date
})

export default mongoose.model("reviews",reviewSchema);