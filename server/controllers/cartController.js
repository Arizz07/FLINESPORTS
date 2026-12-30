import cart from '../models/cart.js';
import products from '../models/products.js';

export const addToCart = async (req,res)=>{
    try {
        let {pr_id,quantity} = req.body;
        console.log("reached",pr_id,quantity);
        
        quantity = Number(quantity);
        if(!Number.isFinite(quantity) || quantity <= 0){
            return res.status(400).json({message:"Quantity must be greater than zero"});
        }
        const userId = req.user._id
        const foundProduct = await products.findById(pr_id);
        if(!foundProduct){
            return res.status(404).json({message:"Product not found"})
        }
        const carts = await cart.findOne({userId})
        if(!carts){
            if(quantity > foundProduct.stock){
                return res.status(400).json({message:`Only ${foundProduct.stock} available`});
            }
            const newCart = new cart({
                userId,
                items:[{
                    pr_id,
                    quantity,
                    price:foundProduct.price
                }]

            })
            await newCart.save();
            return res.status(201).json({message:"Product added to cart successfully",cart:newCart})
        }
        const existsItem = carts.items.find(item => item.pr_id.toString() === pr_id);
        const newQuantity = existsItem ? existsItem.quantity + quantity : quantity;
        if(newQuantity > foundProduct.stock){
            return res.status(400).json({message:`Only ${foundProduct.stock} available`});
        }
        if(existsItem){
            existsItem.quantity = newQuantity;
        }else{
            carts.items.push({
                pr_id,
                quantity,
                price:foundProduct.price
            })
        }
        await carts.save();
        res.status(200).json({message:"Product added to cart successfully",cart:carts})

    } catch (error) {
        res.status(500).json({message:"Internal server error"});
    }
}

export const getCart = async (req,res)=>{
    try {
        const userId = req.user._id;
        
        const carts = await cart.findOne({userId}).populate('items.pr_id');
        if(!carts){
            return res.status(200).json({items:[]});
        }
        
        return res.status(200).json(carts)

    } catch (error) {
        console.log(error);
        
        return res.status(500).json({message:"Internal server error"});
        
    }
}

export const updateCart = async (req, res) => {
    try {
        
        const userId = req.user._id;
        const { pr_id } = req.params;
        const { quantity } = req.body;
        
        const carts = await cart.findOne({userId});
        if(!carts){
            return res.status(404).json({message:"Cart Not Found"});
        }
        const existItem = carts.items.find(item => item.pr_id.toString() === pr_id);
   
        if(!existItem){
            return res.status(404).json({message:"Product not found in cart"});
        }
        if(quantity <= 0){
            return res.status(400).json({message:"Quantity must be greater than zero"});
        }

        const product =  await products.findById(pr_id);
        if(!product){
            return res.status(404).json({message:"Product not found"});
        }

        if(quantity > product.stock){
             return res.status(400).json({message: `Only ${product.stock} available`});
        }
        
        existItem.quantity = quantity;
        await carts.save();
        return res.status(200).json({message:"Cart updated successfully",cart:carts});

    } catch (error) {
        return res.status(500).json({message:"Internal server error"});
    }
}

export const removeCart = async (req,res)=>{
    try {
        const userId = req.user._id;
        const {pr_id} = req.params;
        const existsCArt = await cart.findOne({userId});
        if(!existsCArt){
            return res.status(404).json({message:"Cart Not Found"});
        }
       existsCArt.items = existsCArt.items.filter(item=> item.pr_id.toString() !== pr_id);
       await existsCArt.save();
        res.status(200).json({message:"Product removed from cart successfully",cart:existsCArt})
    } catch (error) {
        res.status(500).json({message:"Internal server error"});
    }
}