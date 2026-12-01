import prisma from '../lib/prisma';
import { catalogIdSchema } from '../utils/auth.validation';
export const getProducts = async (req, res) => {
    try {
        const products = await prisma.product.findMany({
            where: {
                status: 'ACTIVE',
                OR: [
                    { catalogId: null },
                    { catalog: { status: 'ACTIVE' } },
                ],
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
        if (products.length === 0) {
            return res.status(200).json({
                message: 'No products available',
                products: [],
            });
        }
        return res.status(200).json({
            message: 'Products retrieved successfully',
            count: products.length,
            products,
        });
    }
    catch (error) {
        console.error('Get products error:', error);
        return res.status(500).json({
            message: 'Failed to retrieve products',
        });
    }
};
export const getCatalogs = async (req, res) => {
    try {
        const catalogs = await prisma.catalog.findMany({
            where: {
                status: 'ACTIVE',
            },
            include: {
                products: {
                    where: {
                        status: 'ACTIVE',
                    },
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
            },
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
    catch (error) {
        console.error('Get catalogs error:', error);
        return res.status(500).json({
            message: 'Failed to retrieve catalogs',
        });
    }
};
export const getCatalogById = async (req, res) => {
    try {
        const validation = catalogIdSchema.safeParse(req.params);
        if (!validation.success) {
            return res.status(400).json({
                message: 'Validation failed',
                errors: validation.error.flatten().fieldErrors,
            });
        }
        const { id } = validation.data;
        const catalog = await prisma.catalog.findFirst({
            where: {
                id,
                status: 'ACTIVE',
            },
            include: {
                products: {
                    where: {
                        status: 'ACTIVE',
                    },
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
