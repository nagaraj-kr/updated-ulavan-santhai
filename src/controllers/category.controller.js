import * as categoryService from '../services/category.service.js';

/**
 * GET /api/v1/categories (Public/Authenticated)
 * Returns active categories for Onboarding, Add Product, and Buyer Discovery
 */
export const getActiveCategories = async (_req, res) => {
    try {
        const data = await categoryService.getActiveCategoriesService();
        return res.status(200).json({ success: true, data });
    } catch (err) {
        return res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to fetch categories.',
        });
    }
};

/**
 * GET /api/v1/admin/categories (Admin Portal)
 */
export const getAllCategoriesAdmin = async (_req, res) => {
    try {
        const data = await categoryService.getAllCategoriesAdminService();
        return res.status(200).json({ success: true, data });
    } catch (err) {
        return res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to fetch admin categories.',
        });
    }
};

/**
 * POST /api/v1/admin/categories (Admin Portal)
 */
export const createCategory = async (req, res) => {
    try {
        const data = await categoryService.createCategoryService(req.body);
        return res.status(201).json({
            success: true,
            message: 'Category created successfully.',
            data,
        });
    } catch (err) {
        return res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to create category.',
        });
    }
};

/**
 * PUT /api/v1/admin/categories/:id (Admin Portal)
 */
export const updateCategory = async (req, res) => {
    try {
        const data = await categoryService.updateCategoryService(req.params.id, req.body);
        return res.status(200).json({
            success: true,
            message: 'Category updated successfully.',
            data,
        });
    } catch (err) {
        return res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to update category.',
        });
    }
};

/**
 * PATCH /api/v1/admin/categories/:id/status (Admin Portal)
 */
export const toggleCategoryStatus = async (req, res) => {
    try {
        const data = await categoryService.toggleCategoryStatusService(
            req.params.id,
            req.body?.isActive
        );
        return res.status(200).json({
            success: true,
            message: `Category ${data.isActive ? 'activated' : 'deactivated'} successfully.`,
            data,
        });
    } catch (err) {
        return res.status(err.statusCode || 500).json({
            success: false,
            message: err.message || 'Failed to update category status.',
        });
    }
};