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

// Optional: Export inferred TypeScript type for use in controllers
export type LoginInput = z.infer<typeof loginSchema>['body'];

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
      if (!images) return [];
      if (typeof images === 'string') {
        return images.trim() ? [images.trim()] : [];
      }
      return images.filter((image) => image.trim().length > 0);
    }),
  price: z.coerce.number().positive('Price must be greater than zero'),
  desc: z.string().nullable().optional(),
  catalogId: z.string().uuid('Invalid catalog ID'),
});

export const createProductSchema = productFieldsSchema;
export type CreateProductInput = z.infer<typeof createProductSchema>;

const imageUrlListSchema = z.preprocess((value) => {
  if (typeof value !== 'string') return value;

  const trimmed = value.trim();
  if (!trimmed) return [];

  try {
    return JSON.parse(trimmed);
  } catch {
    return [trimmed];
  }
}, z.array(z.string().url('Valid image URL is required')).optional());

export const updateProductSchema = productFieldsSchema
  .omit({ images: true })
  .partial()
  .extend({
    images: imageUrlListSchema,
    removeImages: imageUrlListSchema,
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    { message: 'Provide at least one field to update' }
  );

export const productIdSchema = z.object({
  id: z.string().uuid('Invalid product ID'),
});

export const catalogIdSchema = z.object({
  id: z.string().uuid('Invalid catalog ID'),
});

const catalogFieldsSchema = z.object({
  name: z.string().trim().min(1, 'Catalog name is required'),
  desc: z.string().nullable().optional(),
});

export const createCatalogSchema = catalogFieldsSchema;
export type CreateCatalogInput = z.infer<typeof createCatalogSchema>;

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
    .refine(
      (val) => ['product', 'products', 'catalog', 'catalogs'].includes(val),
      { message: 'Type must be product or catalog' }
    )
    .transform((val) =>
      (val.startsWith('catalog') ? 'catalog' : 'product') as
        | 'product'
        | 'catalog'
    ),
  id: z.string().uuid('Invalid ID'),
});

export const statusUpdateSchema = z.object({
  status: z
    .preprocess(
      (val) => (typeof val === 'string' ? val.trim().toUpperCase() : val),
      z.enum(['ACTIVE', 'DISABLED'], {
        message: 'Status must be ACTIVE or DISABLED',
      })
    )
    .default('DISABLED'),
});