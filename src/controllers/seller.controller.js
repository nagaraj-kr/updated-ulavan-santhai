import * as onboardingService from '../services/onboarding.service.js';
import { assertAuthorized } from '../utils/authGuard.js';
import * as sellerCategoryAccessRepo from '../repositories/sellerCategoryAccess.repository.js';
/**
 * Controller: Get Seller Dashboard (Gate 2 Guarded)
 * @route GET /api/v1/seller/dashboard
 */
export const getDashboard = async (req, res) => {
  try {
    // Gate 2 Assertion: Re-verify JWT and assert Seller onboarding authorization
    const authUser = await assertAuthorized(req, {
      requireSellerOnboarded: true,
    });

    const result = await onboardingService.getSellerDashboardService(authUser.id);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || 'Failed to load seller dashboard.',
    });
  }
};

/**
 * Controller: Get Seller Profile (Gate 2 Guarded)
 * @route GET /api/v1/seller/profile
 */
export const getSellerProfile = async (req, res) => {
  try {
    const authUser = await assertAuthorized(req, {
      requireSellerOnboarded: true,
    });

    const result = await onboardingService.getSellerProfileService(authUser.id);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || 'Failed to fetch seller profile.',
    });
  }
};

/**
 * Controller: Update Seller Profile (Gate 2 Guarded)
 * @route PUT /api/v1/seller/profile
 */
export const updateSellerProfile = async (req, res) => {
  try {
    const authUser = await assertAuthorized(req, {
      requireSellerOnboarded: true,
    });

    const result = await onboardingService.updateSellerProfileService(authUser.id, req.body);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || 'Failed to update seller profile.',
    });
  }
};

/**
 * Controller: Get Seller's Unlocked Categories (Gate 2 Guarded)
 * @route GET /api/v1/seller/unlocked-categories
 */
export const getUnlockedCategories = async (req, res) => {
  try {
    const authUser = await assertAuthorized(req, {
      requireSellerOnboarded: true,
    });

    const unlocked = await sellerCategoryAccessRepo.findActiveBySellerId(authUser.id);
    return res.status(200).json({
      success: true,
      data: unlocked,
      categoryIds: unlocked.map((c) => c.categoryId),
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || 'Failed to fetch unlocked categories.',
    });
  }
};