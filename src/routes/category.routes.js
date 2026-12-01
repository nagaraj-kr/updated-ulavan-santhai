import { Router } from 'express';
import { getActiveCategories } from '../controllers/category.controller.js';

const router = Router();

// Public endpoint to load active categories, subcategories, required docs, and dynamic form_schema
router.get('/', getActiveCategories);

export default router;