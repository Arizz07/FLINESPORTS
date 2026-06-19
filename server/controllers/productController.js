import products from '../models/products.js';

export const getProducts = async (req,res) =>{
    try {
        
        const {q,sports,category,brand,minPrice,maxPrice,sort} = req.query;
        let filter = {};

        if(sports){
            filter.sports = sports;
        }
        if(category){
            filter.category = category;
        }
        if(brand){
            filter.brand = brand;
        }
        if(minPrice || maxPrice){
            filter.price = {};
            if(minPrice){
                filter.price.$gte = Number(minPrice);
            }
            if(maxPrice){
                filter.price.$lte = Number(maxPrice);
            }
        }
        if(q){
            filter.pr_name = {$regex:q,$options:"i"};
        }

       let sortOptions = {};
       if(sort === "price_asc"){
        sortOptions.price = 1;
       }
       if(sort === "price_desc"){
        sortOptions.price = -1;
       }
       if(sort === "rating"){
        sortOptions.rating = -1;
       }

        const getAllProducts = await products.find(filter).sort(sortOptions);
        // if(getAllProducts.length === 0){
        //     return res.status(404).json({message:"No products found"});
        // }
        res.status(200).json({products:getAllProducts});
    } catch (error) {
        res.status(500).json({message:"Internal server error"});
    }
}

export const getProductsByID = async (req,res) =>{
    try {
        const {id} = req.params;
        
        
        const foundProduct =await products.findById(id);
        if(!foundProduct){
           return res.status(404).json({message:"Product not found"});
        }

        
        return res.status(200).json(foundProduct)
    } catch (error) {
        res.status(500).json({message:"Internal server error"})
    }
}

export const createProduct = async (req,res) =>{
    try{
        const {pr_name,price,description,category,sports,brand,stock,specs} = req.body;
        const imageUrls = req.files.map(file => file.path)
        const newProduct =  new products({
            pr_name,
            price,
            description,
            category,
            images:imageUrls,
            sports,
            brand,
            stock,
            specs
        })
        await newProduct.save();
       
        res.status(201).json({message:"Product created successfully",newProduct})
    }catch(error){ 
        
        res.status(500).json({message:"Internal server error"})
    }
}

export const updateProduct = async (req,res) =>{
    try{
        const {id} = req.params;
        
        const existingProduct = await products.findById(id)
        

        if(!existingProduct){
        return res.status(404).json({message:"Product not found"});
       }

        let imageUrls = existingProduct.images;
        if(req.files.length > 0 ){
            imageUrls = req.files.map(file => file.path)
        }

        const updatedProduct = await products.findByIdAndUpdate(id,{
            pr_name:req.body.pr_name,
            brand:req.body.brand,
            description:req.body.description,
            sports:req.body.sports,
            category:req.body.category,
            spec:req.body.spec ? JSON.stringify(req.body.spec) : {},
            images: imageUrls,
            price:Number(req.body.price),
            stock:Number(req.body.stock),
            },
            {new:true}
    );
       
         res.status(200).json({message:"Product updated successfully",updatedProduct})
    }catch(error){
        console.log(error);
        
        res.status(500).json({message:"Internal server error"})
    }
}

export const deleteProduct = async (req,res) =>{
    try{
        const {id} = req.params;
        const deletedProduct = await products.findByIdAndDelete(id);
        if(!deletedProduct){
            return res.status(404).json({message:"Product not found"});
        }
        res.status(200).json({message:"Product deleted successfully",deletedProduct})
    }catch(error){
        res.status(500).json({message:"Internal server error"})
    }
}

export const getTrendingProducts = async (req,res) =>{
    try {
        const trendingProducts = await products.find().sort({salesCount:-1}).limit(8)
        res.status(200).json({products:trendingProducts})
    } catch(error){
        res.status(500).json({message:"Internal server error"})
    }
}