import reviews from '../models/reviews.js';
import products from '../models/products.js';

export const createReview = async (req,res)=>{
    try {
        const userId = req.user._id;
        const {rating,comment} = req.body;
        const {pr_id} = req.params;
        
        
        const existsProduct = await products.findById(pr_id);
        if(!existsProduct){
            return res.status(404).json({message:"Product not found"});
        }

        const duplicateReview = await reviews.findOne({userId, pr_id});
        if(duplicateReview){
            return res.status(400).json({message:"You have already reviewed this product"});
        }

        const newReview = new reviews({
            userId,
            pr_id,
            rating,
            comment,
            createdAt: new Date()
        });

        await newReview.save();

        const ratingAgg = await reviews.aggregate([
            { $match: { pr_id: existsProduct._id } },
            { $group: { _id: '$pr_id', avgRating: { $avg: '$rating' } } }
        ]);
        const avgRating = ratingAgg[0]?.avgRating
            ? Math.round(ratingAgg[0].avgRating * 10) / 10
            : 0;
        await products.findByIdAndUpdate(pr_id, { rating: avgRating });

        res.status(201).json({message:"Review created successfully", review:newReview});
    } catch (error) {
        
        return res.status(500).json({message:"Internal Server Error",error:error.message});
    }
}

export const getReviews = async (req,res)=>{
    try {
        const {pr_id} = req.params;
        
        const reviewsList = await reviews.find({pr_id}).populate('userId', 'name');
        console.log(reviewsList);
        
        res.status(200).json({reviews:reviewsList});
    } catch (error) {
        return res.status(500).json({message:"Internal Server Error",error:error.message});
    }
}

