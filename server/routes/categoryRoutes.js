import express from 'express';
import { createCategory,getCategory,deleteCategory } from '../controllers/categoryController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.post('/',protect,adminOnly,createCategory);
router.get('/',getCategory);
router.delete('/:id',protect,adminOnly,deleteCategory)

export default router;