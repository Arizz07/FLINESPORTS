import mongoose from "mongoose";

const orderSchema = mongoose.Schema({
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
            pr_name:{
                type:String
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
    subTotal:{
        type:Number,
        required:true
    },
    deliveryFee:{
        type:Number,
        default:0
    },
    totalAmount: {
        type: Number,
        required: true
    },
    status:{
        type:String,
        default:"pending"
    },
    paymentMethod:{
        type:String,
        required:true,
        default:"cod"
    },
    paymentStatus:{
        type:String,
        default:"pending"
    },
    deliveryAddress:{
        type:String,
        required:true
    },
    razorpayPaymentId:{
        type:String
    },


    createdAt: {
        type: Date,
        default: Date.now
    }
})

export default mongoose.model("orders",orderSchema);