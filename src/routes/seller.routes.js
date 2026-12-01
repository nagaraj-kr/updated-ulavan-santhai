import { Router } from 'express';
import { verifyToken } from '../middleware/auth.middleware.js';

import {
  getDashboard,
  getSellerProfile,
  updateSellerProfile,
  getUnlockedCategories,
} from '../controllers/seller.controller.js';


import { getAllSellers } from '../controllers/admin.controller.js';


const router = Router();

// Route: Protected Seller Dashboard
// Endpoints: GET /api/v1/seller/dashboard & GET /api/seller/dashboard
router.get('/dashboard', verifyToken, getDashboard);


// Route: Protected Seller Profile (Fetch & Update)
// Endpoints: GET /api/v1/seller/profile & PUT /api/v1/seller/profile
router.get('/profile', verifyToken, getSellerProfile);
router.put('/profile', verifyToken, updateSellerProfile);

// Route: Fetch Seller's Paid / Unlocked Categories
// Endpoints: GET /api/v1/seller/unlocked-categories & GET /api/seller/unlocked-categories
router.get('/unlocked-categories', verifyToken, getUnlockedCategories);

// Route: All Sellers Query (for Admin Portal)
// Endpoints: GET /api/v1/seller/all & GET /api/v1/seller/sellers
router.get('/all', getAllSellers);
router.get('/sellers', getAllSellers);


export default router;

