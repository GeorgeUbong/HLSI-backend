import crypto from 'node:crypto';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import prisma from '../lib/prisma';
import { extractStoragePathFromUrl, getSupabaseBucket, supabase, } from '../lib/supabase';
import { loginSchema, createProductSchema, updateProductSchema, productIdSchema, deleteProductImageSchema, catalogIdSchema, createCatalogSchema, updateCatalogSchema, statusTargetSchema, statusUpdateSchema, } from '../utils/auth.validation';
import { generateToken } from '../middlewares/app.middlewares';
//LOGIN
export const login = async (req, res) => {
    try {
        // Validate request body
        const validation = loginSchema.safeParse({ body: req.body });
        if (!validation.success) {
            return res.status(400).json({
                message: 'Validation failed',
                errors: validation.error.flatten().fieldErrors,
            });
        }
        const { email, password } = validation.data.body;
        // Find user
        const user = await prisma.user.findUnique({
            where: { email },
        });
        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password',
            });
        }
        // Compare passwords
        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) {
            return res.status(401).json({
                message: 'Invalid email or password',
            });
        }
        // Generate JWT
        const token = generateToken(user.id);
        return res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                email: user.email,
            },
        });
    }
    catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({
            message: 'Internal server error',
        });
    }
};
const catalogExists = async (id) => Boolean(await prisma.catalog.findUnique({
    where: { id },
    select: { id: true },
}));
const removeStorageImages = async (urls) => {
    if (urls.length === 0)
        return;
    const bucket = getSupabaseBucket();
    const paths = urls
        .map((url) => extractStoragePathFromUrl(url, bucket))
        .filter((storagePath) => Boolean(storagePath));
    if (paths.length === 0)
        return;
    const { error } = await supabase.storage.from(bucket).remove(paths);
    if (error) {
        console.error('Supabase storage delete error:', error.message);
    }
};
//CREATE PRODUCT
export const createProduct = async (req, res) => {
    try {
        // Validate request body
        const validation = createProductSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                message: 'Validation failed',
                errors: validation.error.flatten().fieldErrors,
            });
        }
        const { name, images, price, desc, catalogId } = validation.data;
        if (catalogId && !(await catalogExists(catalogId))) {
            return res.status(404).json({
                message: 'Catalog not found',
            });
        }
        // Create product
        const product = await prisma.product.create({
            data: {
                name,
                images: images ?? [],
                price,
                desc,
                ...(catalogId !== undefined && { catalogId }),
            },
        });
        return res.status(201).json({
            message: 'Product created successfully',
            product,
        });
    }
    catch (error) {
        console.error('Create product error:', error);
        return res.status(500).json({
            message: 'Failed to create product',
        });
    }
};
//UPDATE PRODUCT
export const updateProduct = async (req, res) => {
    try {
        const idValidation = productIdSchema.safeParse(req.params);
        if (!idValidation.success) {
            return res.status(400).json({
                message: 'Validation failed',
                errors: idValidation.error.flatten().fieldErrors,
            });
        }
        const { id } = idValidation.data;
        const validation = updateProductSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                message: 'Validation failed',
                errors: validation.error.flatten().fieldErrors,
            });
        }
        const existingProduct = await prisma.product.findUnique({
            where: { id },
        });
        if (!existingProduct) {
            return res.status(404).json({
                message: 'Product not found',
            });
        }
        const { name, images, price, desc, catalogId } = validation.data;
        if (catalogId && !(await catalogExists(catalogId))) {
            return res.status(404).json({
                message: 'Catalog not found',
            });
        }
        const updatedProduct = await prisma.product.update({
            where: { id },
            data: {
                ...(name !== undefined && { name }),
                ...(images !== undefined && { images }),
                ...(price !== undefined && { price }),
                ...(desc !== undefined && { desc }),
                ...(catalogId !== undefined && { catalogId }),
            },
        });
        if (images !== undefined) {
            const removedImages = existingProduct.images.filter((img) => !images.includes(img));
            await removeStorageImages(removedImages);
        }
        return res.status(200).json({
            message: 'Product updated successfully',
            product: updatedProduct,
        });
    }
    catch (error) {
        console.error('Update product error:', error);
        return res.status(500).json({
            message: 'Failed to update product',
        });
    }
};
//DELETE PRODUCT
export const deleteProduct = async (req, res) => {
    try {
        const validation = productIdSchema.safeParse(req.params);
        if (!validation.success) {
            return res.status(400).json({
                message: 'Validation failed',
                errors: validation.error.flatten().fieldErrors,
            });
        }
        const { id } = validation.data;
        // Check if product exists
        const existingProduct = await prisma.product.findUnique({
            where: { id },
        });
        if (!existingProduct) {
            return res.status(404).json({
                message: 'Product not found',
            });
        }
        // Delete product
        await prisma.product.delete({
            where: { id },
        });
        await removeStorageImages(existingProduct.images);
        return res.status(200).json({
            message: 'Product deleted successfully',
        });
    }
    catch (error) {
        console.error('Delete product error:', error);
        return res.status(500).json({
            message: 'Failed to delete product',
        });
    }
};
// UPLOAD PRODUCT IMAGES
export const uploadProductImages = async (req, res) => {
    try {
        const idValidation = productIdSchema.safeParse(req.params);
        if (!idValidation.success) {
            return res.status(400).json({
                message: 'Validation failed',
                errors: idValidation.error.flatten().fieldErrors,
            });
        }
        const files = req.files;
        if (!files || files.length === 0) {
            return res.status(400).json({
                message: 'At least one image file is required',
            });
        }
        const { id } = idValidation.data;
        const existingProduct = await prisma.product.findUnique({
            where: { id },
        });
        if (!existingProduct) {
            return res.status(404).json({
                message: 'Product not found',
            });
        }
        const bucket = getSupabaseBucket();
        const uploadedPaths = [];
        const publicUrls = [];
        for (const file of files) {
            const ext = path.extname(file.originalname);
            const storagePath = `${id}/${crypto.randomUUID()}${ext}`;
            const { error } = await supabase.storage
                .from(bucket)
                .upload(storagePath, file.buffer, {
                contentType: file.mimetype,
                upsert: false,
            });
            if (error) {
                if (uploadedPaths.length > 0) {
                    await supabase.storage.from(bucket).remove(uploadedPaths);
                }
                return res.status(500).json({
                    message: 'Failed to upload image to storage',
                });
            }
            uploadedPaths.push(storagePath);
            const { data: publicUrlData } = supabase.storage
                .from(bucket)
                .getPublicUrl(storagePath);
            publicUrls.push(publicUrlData.publicUrl);
        }
        try {
            const updatedProduct = await prisma.product.update({
                where: { id },
                data: {
                    images: {
                        push: publicUrls,
                    },
                },
            });
            return res.status(200).json({
                message: 'Images uploaded successfully',
                images: publicUrls,
                product: updatedProduct,
            });
        }
        catch (dbError) {
            if (uploadedPaths.length > 0) {
                await supabase.storage.from(bucket).remove(uploadedPaths);
            }
            throw dbError;
        }
    }
    catch (error) {
        console.error('Upload product images error:', error);
        return res.status(500).json({
            message: 'Failed to upload product images',
        });
    }
};
// DELETE PRODUCT IMAGE
export const deleteProductImage = async (req, res) => {
    try {
        const idValidation = productIdSchema.safeParse(req.params);
        if (!idValidation.success) {
            return res.status(400).json({
                message: 'Validation failed',
                errors: idValidation.error.flatten().fieldErrors,
            });
        }
        const bodyValidation = deleteProductImageSchema.safeParse(req.body);
        if (!bodyValidation.success) {
            return res.status(400).json({
                message: 'Validation failed',
                errors: bodyValidation.error.flatten().fieldErrors,
            });
        }
        const { id } = idValidation.data;
        const { imageUrl } = bodyValidation.data;
        const existingProduct = await prisma.product.findUnique({
            where: { id },
        });
        if (!existingProduct) {
            return res.status(404).json({
                message: 'Product not found',
            });
        }
        if (!existingProduct.images.includes(imageUrl)) {
            return res.status(404).json({
                message: 'Image not found on product',
            });
        }
        await removeStorageImages([imageUrl]);
        const updatedProduct = await prisma.product.update({
            where: { id },
            data: {
                images: existingProduct.images.filter((img) => img !== imageUrl),
            },
        });
        return res.status(200).json({
            message: 'Image deleted successfully',
            product: updatedProduct,
        });
    }
    catch (error) {
        console.error('Delete product image error:', error);
        return res.status(500).json({
            message: 'Failed to delete product image',
        });
    }
};
// ACTIVATE / DISABLE PRODUCT OR CATALOG
export const updateStatus = async (req, res) => {
    try {
        const targetValidation = statusTargetSchema.safeParse(req.params);
        if (!targetValidation.success) {
            return res.status(400).json({
                message: 'Validation failed',
                errors: targetValidation.error.flatten().fieldErrors,
            });
        }
        const bodyValidation = statusUpdateSchema.safeParse(req.body ?? {});
        if (!bodyValidation.success) {
            return res.status(400).json({
                message: 'Validation failed',
                errors: bodyValidation.error.flatten().fieldErrors,
            });
        }
        const { type, id } = targetValidation.data;
        const { status } = bodyValidation.data;
        const label = type === 'catalog' ? 'Catalog' : 'Product';
        const existing = type === 'catalog'
            ? await prisma.catalog.findUnique({ where: { id } })
            : await prisma.product.findUnique({ where: { id } });
        if (!existing) {
            return res.status(404).json({
                message: `${label} not found`,
            });
        }
        const updated = type === 'catalog'
            ? await prisma.catalog.update({ where: { id }, data: { status } })
            : await prisma.product.update({ where: { id }, data: { status } });
        return res.status(200).json({
            message: `${label} ${status === 'ACTIVE' ? 'activated' : 'disabled'} successfully`,
            [type]: updated,
        });
    }
    catch (error) {
        console.error('Update status error:', error);
        return res.status(500).json({
            message: 'Failed to update status',
        });
    }
};
const toAmount = (value) => (value ? Number(value.toFixed(2)) : 0);
// GET INVENTORY STATS
export const getInventoryStats = async (_req, res) => {
    try {
        const [allAgg, activeAgg, disabledAgg] = await Promise.all([
            prisma.product.aggregate({
                _count: { _all: true },
                _sum: { price: true },
            }),
            prisma.product.aggregate({
                where: { status: 'ACTIVE' },
                _count: { _all: true },
                _sum: { price: true },
            }),
            prisma.product.aggregate({
                where: { status: 'DISABLED' },
                _count: { _all: true },
                _sum: { price: true },
            }),
        ]);
        return res.status(200).json({
            message: 'Inventory stats retrieved successfully',
            stats: {
                totalProducts: allAgg._count._all,
                activeProducts: activeAgg._count._all,
                deactivatedProducts: disabledAgg._count._all,
                totalInventoryPrice: toAmount(allAgg._sum.price),
                activeInventoryPrice: toAmount(activeAgg._sum.price),
                deactivatedInventoryPrice: toAmount(disabledAgg._sum.price),
            },
        });
    }
    catch (error) {
        console.error('Get inventory stats error:', error);
        return res.status(500).json({
            message: 'Failed to retrieve inventory stats',
        });
    }
};
// CREATE CATALOG
export const createCatalog = async (req, res) => {
    try {
        const validation = createCatalogSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                message: 'Validation failed',
                errors: validation.error.flatten().fieldErrors,
            });
        }
        const { name, desc } = validation.data;
        const catalog = await prisma.catalog.create({
            data: {
                name,
                desc,
            },
        });
        return res.status(201).json({
            message: 'Catalog created successfully',
            catalog,
        });
    }
    catch (error) {
        console.error('Create catalog error:', error);
        return res.status(500).json({
            message: 'Failed to create catalog',
        });
    }
};
// GET ALL CATALOGS OR A SINGLE CATALOG (WITH ALL ITEMS INSIDE)
export const getCatalog = async (req, res) => {
    try {
        if (!req.params.id) {
            const catalogs = await prisma.catalog.findMany({
                orderBy: {
                    createdAt: 'desc',
                },
            });
            if (catalogs.length === 0) {
                return res.status(200).json({
                    message: 'No catalogs available',
                    catalogs: [],
                });
            }
            return res.status(200).json({
                message: 'Catalogs retrieved successfully',
                count: catalogs.length,
                catalogs,
            });
        }
        const validation = catalogIdSchema.safeParse(req.params);
        if (!validation.success) {
            return res.status(400).json({
                message: 'Validation failed',
                errors: validation.error.flatten().fieldErrors,
            });
        }
        const { id } = validation.data;
        const catalog = await prisma.catalog.findUnique({
            where: { id },
            include: {
                products: {
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
            },
        });
        if (!catalog) {
            return res.status(404).json({
                message: 'Catalog not found',
            });
        }
        return res.status(200).json({
            message: 'Catalog retrieved successfully',
            catalog,
        });
    }
    catch (error) {
        console.error('Get catalog error:', error);
        return res.status(500).json({
            message: 'Failed to retrieve catalog',
        });
    }
};
// UPDATE CATALOG
export const updateCatalog = async (req, res) => {
    try {
        const idValidation = catalogIdSchema.safeParse(req.params);
        if (!idValidation.success) {
            return res.status(400).json({
                message: 'Validation failed',
                errors: idValidation.error.flatten().fieldErrors,
            });
        }
        const { id } = idValidation.data;
        const validation = updateCatalogSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                message: 'Validation failed',
                errors: validation.error.flatten().fieldErrors,
            });
        }
        const existingCatalog = await prisma.catalog.findUnique({
            where: { id },
        });
        if (!existingCatalog) {
            return res.status(404).json({
                message: 'Catalog not found',
            });
        }
        const { name, desc } = validation.data;
        const updatedCatalog = await prisma.catalog.update({
            where: { id },
            data: {
                ...(name !== undefined && { name }),
                ...(desc !== undefined && { desc }),
            },
        });
        return res.status(200).json({
            message: 'Catalog updated successfully',
            catalog: updatedCatalog,
        });
    }
    catch (error) {
        console.error('Update catalog error:', error);
        return res.status(500).json({
            message: 'Failed to update catalog',
        });
    }
};
// DELETE CATALOG
export const deleteCatalog = async (req, res) => {
    try {
        const validation = catalogIdSchema.safeParse(req.params);
        if (!validation.success) {
            return res.status(400).json({
                message: 'Validation failed',
                errors: validation.error.flatten().fieldErrors,
            });
        }
        const { id } = validation.data;
        const existingCatalog = await prisma.catalog.findUnique({
            where: { id },
        });
        if (!existingCatalog) {
            return res.status(404).json({
                message: 'Catalog not found',
            });
        }
        await prisma.catalog.delete({
            where: { id },
        });
        return res.status(200).json({
            message: 'Catalog deleted successfully',
        });
    }
    catch (error) {
        console.error('Delete catalog error:', error);
        return res.status(500).json({
            message: 'Failed to delete catalog',
        });
    }
};
