import razorpay from '../config/razorpay.js';
import cart from '../models/cart.js';
import orders from '../models/orders.js';
import crypto from 'crypto';
import { sendEmail } from '../utils/sendEmail.js';
import orderPlacedTemplate from '../utils/EmailTemplates/orderPlaced.js';
import orderConfirmedTemplate from '../utils/EmailTemplates/orderConfirmed.js';
import orderShippedTemplate from '../utils/EmailTemplates/orderShpped.js';
import orderDeliveredTemplate from '../utils/EmailTemplates/orderDelivered.js';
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

        for(const item of existsCart.items){
            if(!item.pr_id){
                return res.status(404).json({message:"One or more products in your cart no longer exist"});
            }
            if(item.pr_id.stock < item.quantity){
                return res.status(400).json({
                    message: `${item.pr_id.pr_name} has only ${item.pr_id.stock} left in stock`
                });
            }
        }

        const orderItems = existsCart.items.map(item=>({
            pr_id:item.pr_id._id,
            pr_name:item.pr_id.pr_name,
            quantity:item.quantity,
            price:item.pr_id.price
        }));
        const subTotal = orderItems.reduce((total,item)=>total + item.price * item.quantity,0);
        const deliveryFee = subTotal >= 999 ? 0 : 99;
        const totalAmount = subTotal + deliveryFee;
        const newOrder = new orders({
            userId,
            items:orderItems,
            subTotal,
            deliveryFee,
            totalAmount,
            paymentMethod,
            deliveryAddress
            
        })

        if(paymentMethod === 'cod'){
            const decrementedItems = [];
            for(const item of orderItems){
                const updatedProduct = await products.findOneAndUpdate(
                    { _id: item.pr_id, stock: { $gte: item.quantity } },
                    { $inc: { stock: -item.quantity, salesCount: item.quantity } }
                );
                if(!updatedProduct){
                    for(const dec of decrementedItems){
                        await products.findByIdAndUpdate(dec.id, {
                            $inc: { stock: dec.quantity, salesCount: -dec.quantity }
                        });
                    }
                    return res.status(400).json({
                        message: `${item.pr_name} is out of stock`
                    });
                }
                decrementedItems.push({ id: item.pr_id, quantity: item.quantity });
            }
            await cart.findOneAndDelete({userId});
        }
         await newOrder.save();
        if(paymentMethod === 'cod' && req.user.email ){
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
                return res.status(500).json({message:'Error in Mail'})
            }
        }
        if(order.status === 'shipped'){
             try {
                await sendEmail({
                    to:user.email,
                    subject:'📦 Your Order Has Been Shipped - FlineSports',
                    html:orderShippedTemplate({
                        name:user.name,
                        orderId:order._id,
                    })
                })
                console.log("shipped",user.email);
                
            } catch (err) {
                return res.status(500).json({message:'Error in Mail'})
            }
        }
         if(order.status === 'delivered'){
             try {
                await sendEmail({
                    to:user.email,
                    subject:'🎉 Order Delivered Successfully - FlineSports',
                    html:orderDeliveredTemplate({
                        name:user.name,
                        orderId:order._id,
                    })
                })
            } catch (err) {
                return res.status(500).json({message:'Error in Mail'})
            }
        }

        await order.save();
        res.status(200).json({message:"Order status updated successfully",order});
    } catch (error) {
        return res.status(500).json({message:"Internal Server Error",error:error.message});
    }
}

export const createOrder = async (req,res)=>{
    try {
        const {id} = req.body;
        const order = await orders.findById(id);
        if(!order){
            return res.status(404).json({message:"Order not found"});
        }
        if(order.userId.toString() !== req.user._id.toString()){
            return res.status(403).json({message:"Access denied"});
        }
        if(order.paymentStatus === "paid"){
            return res.status(400).json({message:"Order is already paid"});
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
        if(!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !orderId){
            return res.status(400).json({message:"Missing payment verification fields"});
        }
        const order = await orders.findById(orderId);
        if(!order){
            return res.status(404).json({message:"Order not found"});
        }
        if(order.userId.toString() !== req.user._id.toString()){
            return res.status(403).json({message:"Access denied"});
        }
        if(order.paymentStatus === "paid"){
            return res.status(400).json({message:"Payment already verified"});
        }
        const generatedSignature = crypto.createHmac('sha256',process.env.RAZORPAY_KEY_SECRET)
        .update(razorpay_order_id + "|" + razorpay_payment_id)
        .digest('hex');
        const expectedBuffer = Buffer.from(generatedSignature, 'utf8');
        const receivedBuffer = Buffer.from(String(razorpay_signature), 'utf8');
        const isValidSignature =
            expectedBuffer.length === receivedBuffer.length &&
            crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
        if(!isValidSignature){
            return res.status(400).json({message:"Invalid payment signature"});
        }

        const populatedOrder = await orders.findById(orderId).populate('items.pr_id');
        for(const item of populatedOrder.items){
            if(!item.pr_id || item.pr_id.stock < item.quantity){
                return res.status(400).json({
                    message:`${item.pr_id?.pr_name || item.pr_name || 'Product'} is out of stock`
                });
            }
        }

        const decrementedItems = [];
        for(const item of populatedOrder.items){
            const updatedProduct = await products.findOneAndUpdate(
                { _id: item.pr_id._id, stock: { $gte: item.quantity } },
                { $inc: { salesCount: item.quantity, stock: -item.quantity } }
            );
            if(!updatedProduct){
                for(const dec of decrementedItems){
                    await products.findByIdAndUpdate(dec.id, {
                        $inc: { salesCount: -dec.quantity, stock: dec.quantity }
                    });
                }
                return res.status(400).json({
                    message:`${item.pr_id.pr_name} is out of stock`
                });
            }
            decrementedItems.push({ id: item.pr_id._id, quantity: item.quantity });
        }

        const updatedOrder = await orders.findOneAndUpdate(
            { _id: orderId, paymentStatus: { $ne: "paid" } },
            {
                $set: {
                    paymentStatus: "paid",
                    status: "confirmed",
                    razorpayPaymentId: razorpay_payment_id
                }
            },
            { new: true }
        );
        if(!updatedOrder){
            for(const dec of decrementedItems){
                await products.findByIdAndUpdate(dec.id, {
                    $inc: { salesCount: -dec.quantity, stock: dec.quantity }
                });
            }
            return res.status(400).json({message:"Payment already verified"});
        }

        await cart.findOneAndDelete({userId:updatedOrder.userId});

        const orderUser = await users.findById(updatedOrder.userId).select('name email phone');
        if(orderUser?.email){
            try {
                await sendEmail({
                to:orderUser.email,
                subject:"Order Confirmed - FlineSports",
                html: orderConfirmedTemplate({
                    name:orderUser.name,
                    phone:orderUser.phone,
                    items:updatedOrder.items,
                    orderId:updatedOrder._id,
                    totalAmount:updatedOrder.totalAmount
                })
            })
            } catch (error) {
                console.log("order email failed",error.message);
                
            }
        }
        res.status(200).json({message:"Payment verified and order updated successfully",order:updatedOrder});

    } catch (error) {
        console.log(error);
        
        return res.status(500).json({message:"Internal Server Error",error:error.message});
    }
}