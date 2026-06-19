import mongoose from "mongoose";

const cartSchema = mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref:'users'
    },
    items: [
        {
            pr_id: {
                type: mongoose.Schema.Types.ObjectId,
                ref:'products'
            },
            quantity: {
                type: Number,
                default: 1
            },
            price:{
                type:Number,
                required:true
            }
        }
    ],
    createdAt: {
        type: Date,
        default: Date.now
    }
})

export default mongoose.model("cart",cartSchema);