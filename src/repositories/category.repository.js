import { eq, asc, and, sql } from 'drizzle-orm';
import { db } from '../config/db.js';
import { productCategories, membershipPlans, products, sellerCategoryAccess } from '../models/schema.js';

/**
 * Fetch all active categories with their linked membership plan (for Onboarding, Add Product & Buyer Discovery)
 */
export const findAllActiveWithPlans = async () => {
  return await db
    .select({
      id: productCategories.id,
      code: productCategories.code,
      name: productCategories.name,
      description: productCategories.description,
      planId: productCategories.planId,
      subcategories: productCategories.subcategories,
      requiredDocuments: productCategories.requiredDocuments,
      formSchema: productCategories.formSchema,
      onboardingSchema: productCategories.onboardingSchema,
      sortOrder: productCategories.sortOrder,
      isActive: productCategories.isActive,
      planName: membershipPlans.name,
      priceInPaise: membershipPlans.priceInPaise,
      currency: membershipPlans.currency,
      durationDays: membershipPlans.durationDays,
    })
    .from(productCategories)
    .leftJoin(membershipPlans, eq(productCategories.planId, membershipPlans.id))
    .where(eq(productCategories.isActive, true))
    .orderBy(asc(productCategories.sortOrder), asc(productCategories.name));
};

/**
 * Fetch all categories including inactive ones (for Admin Portal)
 */
export const findAllWithPlans = async () => {
  return await db
    .select({
      id: productCategories.id,
      code: productCategories.code,
      name: productCategories.name,
      description: productCategories.description,
      planId: productCategories.planId,
      subcategories: productCategories.subcategories,
      requiredDocuments: productCategories.requiredDocuments,
      formSchema: productCategories.formSchema,
      onboardingSchema: productCategories.onboardingSchema,
      sortOrder: productCategories.sortOrder,
      isActive: productCategories.isActive,
      createdAt: productCategories.createdAt,
      updatedAt: productCategories.updatedAt,
      planName: membershipPlans.name,
      priceInPaise: membershipPlans.priceInPaise,
      currency: membershipPlans.currency,
    })
    .from(productCategories)
    .leftJoin(membershipPlans, eq(productCategories.planId, membershipPlans.id))
    .orderBy(asc(productCategories.sortOrder), asc(productCategories.name));
};

/**
 * Find a single category by ID
 */
export const findById = async (id) => {
  const rows = await db
    .select()
    .from(productCategories)
    .where(eq(productCategories.id, id))
    .limit(1);
  return rows[0] || null;
};

/**
 * Create a new Admin-defined category
 */
export const createCategory = async (data) => {
  const rows = await db
    .insert(productCategories)
    .values(data)
    .returning();
  return rows[0];
};

/**
 * Update an existing category (name, subcategories, required_documents, form_schema, plan_id, etc.)
 */
export const updateCategory = async (id, data) => {
  const rows = await db
    .update(productCategories)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(productCategories.id, id))
    .returning();
  return rows[0] || null;
};

/**
 * Check if a category is referenced by any products or seller_category_access rows
 * (Prevents hard-deleting categories that have live data)
 */
export const countReferences = async (categoryId) => {
  const [prodCount] = await db
    .select({ count: sql`count(*)::int` })
    .from(products)
    .where(eq(products.categoryId, categoryId));

  const [accessCount] = await db
    .select({ count: sql`count(*)::int` })
    .from(sellerCategoryAccess)
    .where(eq(sellerCategoryAccess.categoryId, categoryId));

  return (prodCount?.count || 0) + (accessCount?.count || 0);
};