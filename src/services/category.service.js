import crypto from 'node:crypto';
import * as categoryRepository from '../repositories/category.repository.js';

/**
 * Normalizes dynamic form_schema array submitted by Admin
 * Ensures every field has a safe snake/camel key, label, valid input type, and boolean required flag
 */
const normalizeFormSchema = (schema = []) => {
  if (!Array.isArray(schema)) return [];
  const allowedTypes = new Set(['text', 'number', 'select', 'textarea', 'date', 'yesno']);

  return schema
    .filter((f) => f && String(f.label || f.key || '').trim())
    .map((f) => {
      const label = String(f.label || f.key).trim();
      const rawKey = String(f.key || label)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');
      const type = allowedTypes.has(String(f.type).toLowerCase())
        ? String(f.type).toLowerCase()
        : 'text';

      return {
        key: rawKey || `field_${crypto.randomInt(100, 999)}`,
        label,
        type,
        required: Boolean(f.required),
        ...(type === 'select' && Array.isArray(f.options)
          ? { options: f.options.map((o) => String(o).trim()).filter(Boolean) }
          : {}),
        ...(f.followUpKey ? { followUpKey: String(f.followUpKey).trim() } : {}),
        ...(f.followUpLabel ? { followUpLabel: String(f.followUpLabel).trim() } : {}),
      };
    });
};

/**
 * Public: Get all active categories with pricing, subcategories, required docs, and dynamic form fields
 */
export const getActiveCategoriesService = async () => {
  const rows = await categoryRepository.findAllActiveWithPlans();
  return rows.map((cat) => ({
    ...cat,
    priceRupees: cat.priceInPaise ? Math.round(cat.priceInPaise / 100) : 365,
  }));
};

/**
 * Admin: Get all categories (active + inactive)
 */
export const getAllCategoriesAdminService = async () => {
  const rows = await categoryRepository.findAllWithPlans();
  return rows.map((cat) => ({
    ...cat,
    priceRupees: cat.priceInPaise ? Math.round(cat.priceInPaise / 100) : 365,
  }));
};

/**
 * Admin: Create a new category with dynamic form_schema & required_documents
 */
export const createCategoryService = async (payload = {}) => {
  const name = String(payload.name || '').trim();
  if (!name) {
    const error = new Error('Category name is required.');
    error.statusCode = 400;
    throw error;
  }

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

  const id = `cat_${slug}_${crypto.randomInt(100, 999)}`;
  const code = String(payload.code || slug.toUpperCase()).trim().toUpperCase();

  const subcategories = Array.isArray(payload.subcategories)
    ? payload.subcategories.map((s) => String(s).trim()).filter(Boolean)
    : [];

  const requiredDocuments = Array.isArray(payload.requiredDocuments)
    ? payload.requiredDocuments.map((d) => String(d).trim().toUpperCase()).filter(Boolean)
    : [];

  const formSchema = normalizeFormSchema(payload.formSchema);
  const onboardingSchema = normalizeFormSchema(payload.onboardingSchema);

  return await categoryRepository.createCategory({
    id,
    code,
    name,
    description: payload.description ? String(payload.description).trim() : null,
    planId: payload.planId || 'SELLER_ANNUAL',
    subcategories,
    requiredDocuments,
    formSchema,
    onboardingSchema,
    sortOrder: Number.isFinite(Number(payload.sortOrder)) ? Number(payload.sortOrder) : 0,
    isActive: payload.isActive !== false,
  });
};

/**
 * Admin: Update an existing category
 */
export const updateCategoryService = async (id, payload = {}) => {
  const existing = await categoryRepository.findById(id);
  if (!existing) {
    const error = new Error('Category not found.');
    error.statusCode = 404;
    throw error;
  }

  const updates = {};
  if (payload.name !== undefined) updates.name = String(payload.name).trim();
  if (payload.description !== undefined) updates.description = String(payload.description || '').trim();
  if (payload.planId !== undefined) updates.planId = payload.planId;
  if (payload.sortOrder !== undefined) updates.sortOrder = Number(payload.sortOrder) || 0;
  if (payload.isActive !== undefined) updates.isActive = Boolean(payload.isActive);

  if (Array.isArray(payload.subcategories)) {
    updates.subcategories = payload.subcategories.map((s) => String(s).trim()).filter(Boolean);
  }
  if (Array.isArray(payload.requiredDocuments)) {
    updates.requiredDocuments = payload.requiredDocuments.map((d) => String(d).trim().toUpperCase()).filter(Boolean);
  }
  if (Array.isArray(payload.formSchema)) {
    updates.formSchema = normalizeFormSchema(payload.formSchema);
  }
  if (Array.isArray(payload.onboardingSchema)) {
    updates.onboardingSchema = normalizeFormSchema(payload.onboardingSchema);
  }

  return await categoryRepository.updateCategory(id, updates);
};

/**
 * Admin: Soft toggle category active/inactive (never breaks existing products)
 */
export const toggleCategoryStatusService = async (id, isActive) => {
  const existing = await categoryRepository.findById(id);
  if (!existing) {
    const error = new Error('Category not found.');
    error.statusCode = 404;
    throw error;
  }

  const nextState = typeof isActive === 'boolean' ? isActive : !existing.isActive;
  return await categoryRepository.updateCategory(id, { isActive: nextState });
};