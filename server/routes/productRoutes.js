import express from 'express';
import {protect , adminOnly} from '../middleware/auth.js';
import { getProducts,getProductsByID,createProduct,updateProduct,deleteProduct, getTrendingProducts, getBestSellers } from '../controllers/productController.js';
import upload from '../middleware/upload.js';

const router  = express.Router();

router.get('/',getProducts);
router.post('/',protect,adminOnly, upload.array("images",5),createProduct);
router.get('/trending',protect,getTrendingProducts)
router.get('/bestsellers',protect,getBestSellers)
router.get('/:id',getProductsByID);
router.put('/:id',protect,adminOnly,upload.array("images",5),updateProduct);
router.delete('/:id',protect,adminOnly,deleteProduct);

export default router;