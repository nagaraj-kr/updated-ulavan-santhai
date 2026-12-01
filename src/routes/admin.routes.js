import { Router } from 'express';
import { adminLogin, getAllBuyers, updateBuyer, getAllSellers, updateSeller } from '../controllers/admin.controller.js';
import { getUserDocuments } from '../controllers/document.controller.js';
import { adminLoginRateLimiter } from '../middleware/rateLimiter.js';
// Add to imports at top of src/routes/admin.routes.js
import {
  getAllCategoriesAdmin,
  createCategory,
  updateCategory,
  toggleCategoryStatus,
} from '../controllers/category.controller.js';


const router = Router();

// Route: Administrator Login
// Rate Limited: 5 attempts per 15 minutes per IP
// Endpoints: POST /api/v1/admin/login & POST /api/admin/login
router.post('/login', adminLoginRateLimiter, adminLogin);

// Route: Get All Buyers for Admin Portal
// Endpoints: GET /api/v1/admin/buyers & GET /api/admin/buyers
router.get('/buyers', getAllBuyers);

// Route: Update Buyer Profile / Status
// Endpoints: PATCH /api/v1/admin/buyers/:id & PUT /api/v1/admin/buyers/:id
router.patch('/buyers/:id', updateBuyer);
router.put('/buyers/:id', updateBuyer);

// Route: Get All Sellers for Admin Portal
// Endpoints: GET /api/v1/admin/sellers & GET /api/admin/sellers
router.get('/sellers', getAllSellers);

// Route: Update Seller Profile / Status
// Endpoints: PATCH /api/v1/admin/sellers/:id & PUT /api/v1/admin/sellers/:id
router.patch('/sellers/:id', updateSeller);
router.put('/sellers/:id', updateSeller);

// Route: Fetch user-wise uploaded documents for a seller from user_documents bucket
// Endpoints: GET /api/v1/admin/sellers/:userId/documents & GET /api/admin/sellers/:userId/documents
router.get('/sellers/:userId/documents', getUserDocuments);


// Add before export default router;
// Route: Admin Category & Dynamic Form Schema Management
router.get('/categories', getAllCategoriesAdmin);
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.patch('/categories/:id/status', toggleCategoryStatus);

export default router;
