import { z } from 'zod';
export const loginSchema = z.object({
    body: z.object({
        email: z
            .string()
            .trim()
            .toLowerCase()
            .email('Invalid email format'),
        password: z
            .string()
            .min(6, 'Password must be at least 6 characters long'),
    }),
});
//const emailSchema = z.string().email("Please enter a valid email address");
const productFieldsSchema = z.object({
    name: z.string().min(1, 'Product name is required'),
    images: z.union([
        z.string(),
        z.array(z.string()),
        z.null(),
    ])
        .optional()
        .transform((images) => {
        if (!images)
            return [];
        if (typeof images === 'string') {
            return images.trim() ? [images.trim()] : [];
        }
        return images.filter((image) => image.trim().length > 0);
    }),
    price: z.coerce.number().positive('Price must be greater than zero'),
    desc: z.string().nullable().optional(),
    catalogId: z.string().uuid('Invalid catalog ID').nullable().optional(),
});
export const createProductSchema = productFieldsSchema;
export const updateProductSchema = productFieldsSchema.partial()
    .refine((data) => Object.keys(data).length > 0, { message: 'Provide at least one field to update' });
export const productIdSchema = z.object({
    id: z.string().uuid('Invalid product ID'),
});
export const deleteProductImageSchema = z.object({
    imageUrl: z.string().url('Valid image URL is required'),
});
export const catalogIdSchema = z.object({
    id: z.string().uuid('Invalid catalog ID'),
});
const catalogFieldsSchema = z.object({
    name: z.string().trim().min(1, 'Catalog name is required'),
    desc: z.string().nullable().optional(),
});
export const createCatalogSchema = catalogFieldsSchema;
export const updateCatalogSchema = catalogFieldsSchema
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
});
export const statusTargetSchema = z.object({
    type: z
        .string()
        .trim()
        .toLowerCase()
        .refine((val) => ['product', 'products', 'catalog', 'catalogs'].includes(val), { message: 'Type must be product or catalog' })
        .transform((val) => (val.startsWith('catalog') ? 'catalog' : 'product')),
    id: z.string().uuid('Invalid ID'),
});
export const statusUpdateSchema = z.object({
    status: z
        .preprocess((val) => (typeof val === 'string' ? val.trim().toUpperCase() : val), z.enum(['ACTIVE', 'DISABLED'], {
        message: 'Status must be ACTIVE or DISABLED',
    }))
        .default('DISABLED'),
});
