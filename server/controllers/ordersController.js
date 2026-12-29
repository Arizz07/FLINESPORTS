import razorpay from '../config/razorpay.js';
import cart from '../models/cart.js';
import orders from '../models/orders.js';
import crypto from 'crypto';
import { sendEmail } from '../utils/sendEmail.js';
import orderPlacedTemplate from '../utils/EmailTemplates/orderPlaced.js';
import orderConfirmedTemplate from '../utils/EmailTemplates/orderConfirmed.js';
import users from '../models/users.js';
import { log } from 'console';
import products from '../models/products.js';

export const placeOrder = async (req,res)=>{
    try {
        const userId = req.user._id;
        const {paymentMethod,deliveryAddress} = req.body;
        const existsCart = await cart.findOne({userId}).populate("items.pr_id");
        if(!existsCart || existsCart.items.length === 0){
            return res.status(404).json({message:"Cart is Empty"});
        }
        const subTotal = existsCart.items.reduce((total,item)=>total + item.price * item.quantity,0);
        const deliveryFee = subTotal >= 999 ? 0 : 99;
        const totalAmount = subTotal + deliveryFee;
        const newOrder = new orders({
            userId,
            items:existsCart.items.map(item=>({
                pr_id:item.pr_id,
                pr_name:item.pr_id.pr_name,
                quantity:item.quantity,
                price:item.price
            })),
            subTotal,
            deliveryFee,
            totalAmount,
            paymentMethod,
            deliveryAddress
            
        })
       
        for(const item of existsCart.items){
            if(item.pr_id.stock < item.quantity){
        return res.status(400).json({
            message: `${item.pr_id.pr_name} has only ${item.pr_id.stock} left in stock`
        });
    }
        }

        if(paymentMethod === 'cod'){

             for(const item of existsCart.items){
            await products.findByIdAndUpdate(item.pr_id._id,{
                $inc:{stock:-item.quantity}
            })

        }
         await cart.findOneAndDelete({userId});
        }
         await newOrder.save();
        if(req.user.email ){
            try {
                await sendEmail({
                to:req.user.email,
                subject:"Order Confirmed - FlineSports",
                html: orderPlacedTemplate({
                    name:req.user.name,
                    phone:req.user.phone,
                    items:newOrder.items,
                    orderId:newOrder._id,
                    totalAmount:newOrder.totalAmount
                })
            })
            } catch (error) {
                console.log("order email failed",error.message);
                
            }
            
        }
       
        console.log(newOrder.totalAmount);
        
        res.status(201).json({message:"Order placed successfully",order:newOrder});
    } catch (error) {
        res.status(500).json({message:"Internal server error"});
    }
}

export const getMyOrders = async (req,res)=>{
    try {
        const userId = req.user._id;
        console.log("reached to orders");
        
        const myOrders = await orders.find({userId}).populate('items.pr_id');
        if(myOrders.length === 0){
            return res.status(404).json({message:"No Orders Found"});
        }
        res.status(200).json({orders:myOrders});
    } catch (error) {
        return res.status(500).json({message:"Internal Server Error",error:error.message});
    }
}

export const getOrders = async (req,res)=>{
    try {
        const userId = req.user._id;
        const {id} = req.params;
        console.log("orderid",id);
        console.log("userid",userId);
        
        
        const order = await orders.findOne({_id:id,userId});
        console.log("found order",order);
        if(!order){
            return res.status(404).json({message:"Order not found"});
        }
        res.status(200).json({order});
    } catch (error) {
        return res.status(500).json({message:"Internal Server Error",error:error.message});
    }
}

export const getAllOrders = async (req,res)=>{
    try {
        const allOrders =  await orders.find();
        if(allOrders.length === 0){
            return res.status(404).json({message:"No Orders Found"});
        }
        res.status(200).json({orders:allOrders});
    } catch (error) {
        return res.status(500).json({message:"Internal Server Error",error:error.message}); 
    }
}

export const updateOrdersStatus = async (req,res)=>{
    try {
        const {id} = req.params;
        
        const status = req.body.status.toLowerCase();

        const order = await orders.findById(id);
        if(!order){
            return res.status(404).json({message:"Order not found"});
        }

        const user = await users.findById(order.userId)
        console.log(user.email);
        
        
        const validStatus = ["pending","confirmed","shipped","delivered"];
        
        if(!validStatus.includes(status)){
            return res.status(400).json({message:"Invalid status value"});
        }
        order.status = status;
        if(order.status === 'confirmed'){
            try {
                await sendEmail({
                    to:user.email,
                    subject:`✅ Order Confirmed - FlineSports`,
                    html:orderConfirmedTemplate({
                        name:user.name,
                        orderId:order._id,
                    })
                })
                console.log("confirmed",user.email);
                
            } catch (err) {
                res.status(500).json({message:'Error in Mail'})
            }
        }
        if(order.status === 'shipped'){
             try {
                await sendEmail({
                    to:user.email,
                    subject:'📦 Your Order Has Been Shipped - FlineSports',
                    html:orderConfirmedTemplate({
                        name:user.name,
                        orderId:order._id,
                    })
                })
                console.log("shipped",req.user.email);
                
            } catch (err) {
                res.status(500).json({message:'Error in Mail'})
            }
        }
         if(order.status === 'delivered'){
             try {
                await sendEmail({
                    to:user.email,
                    subject:'🎉 Order Delivered Successfully - FlineSports',
                    html:orderConfirmedTemplate({
                        name:user.name,
                        orderId:order._id,
                    })
                })
            } catch (err) {
                res.status(500).json({message:'Error in Mail'})
            }
        }

        await order.save();
        res.status(200).json({message:"Order status updated successfully",order});
    } catch (error) {
        return res.status(500).json({message:"Internal Server Error",error:error.message});
        console.log(error);
        
    }
}

export const createOrder = async (req,res)=>{
    try {
        const {id} = req.body;
        const order = await orders.findById(id);
        if(!order){
            return res.status(404).json({message:"Order not found"});
        }
        const razorpayOrder = await razorpay.orders.create({
            amount:order.totalAmount * 100,
            currency:"INR",
            receipt:order._id.toString()
        })
        res.status(200).json({message:"Razorpay order created successfully", razorpayOrder});
    } catch (error) {
        res.status(500).json({message:"Internal Server Error",error:error.message});
    }
}

export const verifyPayment = async (req,res)=>{
    try {
        const {razorpay_order_id,razorpay_payment_id,razorpay_signature,orderId} = req.body;
        const order = await orders.findById(orderId);
        if(!order){
            return res.status(404).json({message:"Order not found"});
        }
        const generatedSignature = crypto.createHmac('sha256',process.env.RAZORPAY_KEY_SECRET)
        .update(razorpay_order_id + "|" + razorpay_payment_id)
        .digest('hex');
        if(generatedSignature !== razorpay_signature){
            return res.status(400).json({message:"Invalid payment signature"});
        }
        await cart.findOneAndDelete({userId:order.userId})
        order.paymentStatus = "paid";
        order.status = "confirmed";
        order.razorpayPaymentId = razorpay_payment_id;  
        const populatedOrder = await orders.findById(orderId).populate('items.pr_id')

        for(const item of populatedOrder.items){
            const product = await products.findById(item.pr_id._id)
            if(product.stock < item.quantity){
                 return res.status(400).json({
            message:`${product.pr_name} is out of stock`
        });
            }
            await products.findByIdAndUpdate(item.pr_id._id,{
                $inc:{
                    salesCount:item.quantity,
                    stock:-item.quantity
                }
            })
        }
        await order.save();

         if(req.user.email ){
            try {
                await sendEmail({
                to:req.user.email,
                subject:"Order Confirmed - FlineSports",
                html: orderConfirmedTemplate({
                    name:req.user.name,
                    phone:req.user.phone,
                    items:order.items,
                    orderId:order._id,
                    totalAmount:order.totalAmount
                })
            })
            } catch (error) {
                console.log("order email failed",error.message);
                
            }
        }
        res.status(200).json({message:"Payment verified and order updated successfully",order});

    } catch (error) {
        console.log(error);
        
        return res.status(500).json({message:"Internal Server Error",error:error.message});
    }
}