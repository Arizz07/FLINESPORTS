import express from 'express';
import { createCategory,getCategory,deleteCategory } from '../controllers/categoryController.js';

const router = express.Router();

router.post('/',createCategory);
router.get('/',getCategory);
router.delete('/:id',deleteCategory)

export default router;