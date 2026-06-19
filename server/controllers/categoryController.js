import category from '../models/Category.js';

export const createCategory = async (req,res)=>{
    try {
        const {name,slug,sports,images} = req.body;
        const newCategory = new category({
            name,
            slug,
            sports,
            images
        })
        await newCategory.save();
        return res.status(200).json({message:"Category created successfuly",category:newCategory});
    } catch (error) {
        return res.status(500).json({message:"Internal server error"});
    }
}

export const getCategory = async (req,res)=>{
    try {
        const allCategory = await category.find();
        if(allCategory.length === 0){
            return res.status(404).json({message:"No Category Found"});
        }
        res.status(200).json({message:"category fetched successfully",category:allCategory})
    } catch (error) {
         return res.status(500).json({message:"Internal server error"});
    }
}

export const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const isFound = await category.findByIdAndDelete(id);
        if (!isFound) {
            return res.status(404).json({ message: "category not found" });
        }
        return res.status(200).json({ message: "category deleted successfully" });
    } catch (error) {
        return res.status(500).json({ message: "Internal server error" });
    }

}