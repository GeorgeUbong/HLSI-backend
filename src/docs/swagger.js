export const swaggerSpec = {
    openapi: '3.0.3',
    info: {
        title: 'Admin Backend API',
        version: '1.0.0',
        description: 'API documentation for product management and admin authentication.',
    },
    servers: [
        {
            url: '/',
            description: 'Current server',
        },
        {
            url: 'http://localhost:3000',
            description: 'Local development server',
        },
    ],
    tags: [
        { name: 'Health', description: 'Service health check' },
        { name: 'Products', description: 'Public product endpoints' },
        { name: 'Catalogs', description: 'Public catalog endpoints' },
        { name: 'Admin', description: 'Admin authentication and product/catalog management' },
    ],
    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
                description: 'Enter the JWT token returned by POST /api/v1/admin/login',
            },
        },
        schemas: {
            Product: {
                type: 'object',
                properties: {
                    id: {
                        type: 'string',
                        format: 'uuid',
                        example: '550e8400-e29b-41d4-a716-446655440000',
                    },
                    name: {
                        type: 'string',
                        example: 'Wireless Headphones',
                    },
                    images: {
                        type: 'array',
                        items: { type: 'string' },
                        example: ['https://example.com/headphones.jpg'],
                    },
                    price: {
                        oneOf: [{ type: 'string' }, { type: 'number' }],
                        example: '99.99',
                    },
                    desc: {
                        type: 'string',
                        nullable: true,
                        example: 'Noise-cancelling over-ear headphones',
                    },
                    status: {
                        type: 'string',
                        enum: ['ACTIVE', 'DISABLED'],
                        example: 'ACTIVE',
                    },
                    catalogId: {
                        type: 'string',
                        format: 'uuid',
                        nullable: true,
                    },
                    createdAt: {
                        type: 'string',
                        format: 'date-time',
                    },
                    updatedAt: {
                        type: 'string',
                        format: 'date-time',
                    },
                },
            },
            Catalog: {
                type: 'object',
                properties: {
                    id: {
                        type: 'string',
                        format: 'uuid',
                        example: '550e8400-e29b-41d4-a716-446655440001',
                    },
                    name: {
                        type: 'string',
                        example: 'Electronics',
                    },
                    desc: {
                        type: 'string',
                        nullable: true,
                        example: 'Audio and computing devices',
                    },
                    status: {
                        type: 'string',
                        enum: ['ACTIVE', 'DISABLED'],
                        example: 'ACTIVE',
                    },
                    products: {
                        type: 'array',
                        items: { $ref: '#/components/schemas/Product' },
                    },
                    createdAt: {
                        type: 'string',
                        format: 'date-time',
                    },
                    updatedAt: {
                        type: 'string',
                        format: 'date-time',
                    },
                },
            },
            UpdateStatusRequest: {
                type: 'object',
                properties: {
                    status: {
                        type: 'string',
                        enum: ['ACTIVE', 'DISABLED'],
                        default: 'DISABLED',
                        example: 'DISABLED',
                    },
                },
            },
            InventoryStats: {
                type: 'object',
                properties: {
                    totalProducts: { type: 'integer', example: 25 },
                    activeProducts: { type: 'integer', example: 20 },
                    deactivatedProducts: { type: 'integer', example: 5 },
                    totalInventoryPrice: { type: 'number', example: 2499.5 },
                    activeInventoryPrice: { type: 'number', example: 2099.5 },
                    deactivatedInventoryPrice: { type: 'number', example: 400.0 },
                },
            },
            CreateCatalogRequest: {
                type: 'object',
                required: ['name'],
                properties: {
                    name: {
                        type: 'string',
                        minLength: 1,
                        example: 'Electronics',
                    },
                    desc: {
                        type: 'string',
                        nullable: true,
                        example: 'Audio and computing devices',
                    },
                },
            },
            UpdateCatalogRequest: {
                type: 'object',
                minProperties: 1,
                properties: {
                    name: {
                        type: 'string',
                        minLength: 1,
                        example: 'Updated Electronics',
                    },
                    desc: {
                        type: 'string',
                        nullable: true,
                        example: 'Updated catalog description',
                    },
                },
            },
            LoginRequest: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                    email: {
                        type: 'string',
                        format: 'email',
                        example: 'admin@example.com',
                    },
                    password: {
                        type: 'string',
                        minLength: 6,
                        example: 'secret123',
                    },
                },
            },
            CreateProductRequest: {
                type: 'object',
                required: ['name', 'price'],
                properties: {
                    name: {
                        type: 'string',
                        minLength: 1,
                        example: 'Wireless Headphones',
                    },
                    images: {
                        oneOf: [
                            { type: 'string' },
                            { type: 'array', items: { type: 'string' } },
                        ],
                        nullable: true,
                        example: ['https://example.com/headphones.jpg'],
                    },
                    price: {
                        type: 'number',
                        exclusiveMinimum: 0,
                        example: 99.99,
                    },
                    desc: {
                        type: 'string',
                        nullable: true,
                        example: 'Noise-cancelling over-ear headphones',
                    },
                    catalogId: {
                        type: 'string',
                        format: 'uuid',
                        nullable: true,
                    },
                },
            },
            UpdateProductRequest: {
                type: 'object',
                minProperties: 1,
                properties: {
                    name: {
                        type: 'string',
                        minLength: 1,
                        example: 'Updated Headphones',
                    },
                    images: {
                        oneOf: [
                            { type: 'string' },
                            { type: 'array', items: { type: 'string' } },
                        ],
                        nullable: true,
                        example: ['https://example.com/headphones-v2.jpg'],
                    },
                    price: {
                        type: 'number',
                        exclusiveMinimum: 0,
                        example: 119.99,
                    },
                    desc: {
                        type: 'string',
                        nullable: true,
                        example: 'Updated product description',
                    },
                    catalogId: {
                        type: 'string',
                        format: 'uuid',
                        nullable: true,
                    },
                },
            },
            ValidationErrorResponse: {
                type: 'object',
                properties: {
                    message: {
                        type: 'string',
                        example: 'Validation failed',
                    },
                    errors: {
                        type: 'object',
                        additionalProperties: {
                            type: 'array',
                            items: { type: 'string' },
                        },
                    },
                },
            },
            MessageResponse: {
                type: 'object',
                properties: {
                    message: {
                        type: 'string',
                    },
                },
            },
        },
    },
    paths: {
        '/': {
            get: {
                tags: ['Health'],
                summary: 'Health check',
                responses: {
                    '200': {
                        description: 'Service is running',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        message: { type: 'string', example: 'the app is on' },
                                    },
                                },
                            },
                        },
                    },
                },
            },
        },
        '/api/v1/products': {
            get: {
                tags: ['Products'],
                summary: 'List all active products',
                description: 'Retrieves all active products (excluding disabled products and products under disabled catalogs), sorted by creation date descending.',
                responses: {
                    '200': {
                        description: 'Active products list (may be empty)',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        message: {
                                            type: 'string',
                                            example: 'Products retrieved successfully',
                                        },
                                        count: {
                                            type: 'integer',
                                            example: 1,
                                        },
                                        products: {
                                            type: 'array',
                                            items: { $ref: '#/components/schemas/Product' },
                                        },
                                    },
                                },
                            },
                        },
                    },
                    '500': {
                        description: 'Server error',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                },
            },
        },
        '/api/v1/catalogs': {
            get: {
                tags: ['Catalogs'],
                summary: 'List all active catalogs',
                description: 'Retrieves all active catalogs along with their active products, sorted by creation date descending.',
                responses: {
                    '200': {
                        description: 'Active catalogs list (may be empty)',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        message: {
                                            type: 'string',
                                            example: 'Catalogs retrieved successfully',
                                        },
                                        count: {
                                            type: 'integer',
                                            example: 1,
                                        },
                                        catalogs: {
                                            type: 'array',
                                            items: { $ref: '#/components/schemas/Catalog' },
                                        },
                                    },
                                },
                            },
                        },
                    },
                    '500': {
                        description: 'Server error',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                },
            },
        },
        '/api/v1/catalogs/{id}': {
            get: {
                tags: ['Catalogs'],
                summary: 'Get an active catalog by ID',
                description: 'Retrieves an active catalog along with all active products inside it.',
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        description: 'Catalog UUID',
                        schema: { type: 'string', format: 'uuid' },
                    },
                ],
                responses: {
                    '200': {
                        description: 'Catalog retrieved successfully',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        message: {
                                            type: 'string',
                                            example: 'Catalog retrieved successfully',
                                        },
                                        catalog: { $ref: '#/components/schemas/Catalog' },
                                    },
                                },
                            },
                        },
                    },
                    '400': {
                        description: 'Validation failed',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ValidationErrorResponse' },
                            },
                        },
                    },
                    '404': {
                        description: 'Catalog not found',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '500': {
                        description: 'Failed to retrieve catalog',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                },
            },
        },
        '/api/v1/admin/stats': {
            get: {
                tags: ['Admin'],
                summary: 'Get inventory statistics',
                description: 'Returns total, active, and deactivated product counts and total inventory prices.',
                security: [{ bearerAuth: [] }],
                responses: {
                    '200': {
                        description: 'Inventory stats retrieved successfully',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        message: {
                                            type: 'string',
                                            example: 'Inventory stats retrieved successfully',
                                        },
                                        stats: { $ref: '#/components/schemas/InventoryStats' },
                                    },
                                },
                            },
                        },
                    },
                    '401': {
                        description: 'Authentication token is required',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '403': {
                        description: 'Invalid or expired token',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '500': {
                        description: 'Failed to retrieve inventory stats',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                },
            },
        },
        '/api/v1/admin/login': {
            post: {
                tags: ['Admin'],
                summary: 'Admin login',
                description: 'Authenticates an admin user and returns a JWT bearer token.',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/LoginRequest' },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Login successful',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        message: { type: 'string', example: 'Login successful' },
                                        token: { type: 'string' },
                                        user: {
                                            type: 'object',
                                            properties: {
                                                id: { type: 'string', format: 'uuid' },
                                                email: { type: 'string', format: 'email' },
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                    '400': {
                        description: 'Validation failed',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ValidationErrorResponse' },
                            },
                        },
                    },
                    '401': {
                        description: 'Invalid email or password',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '500': {
                        description: 'Internal server error',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                },
            },
        },
        '/api/v1/admin/catalogs': {
            get: {
                tags: ['Admin'],
                summary: 'List all catalogs in the database',
                description: 'Retrieves all catalogs (both active and disabled) sorted by creation date descending.',
                security: [{ bearerAuth: [] }],
                responses: {
                    '200': {
                        description: 'Catalogs list (may be empty)',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        message: {
                                            type: 'string',
                                            example: 'Catalogs retrieved successfully',
                                        },
                                        count: {
                                            type: 'integer',
                                            example: 1,
                                        },
                                        catalogs: {
                                            type: 'array',
                                            items: { $ref: '#/components/schemas/Catalog' },
                                        },
                                    },
                                },
                            },
                        },
                    },
                    '401': {
                        description: 'Authentication token is required',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '403': {
                        description: 'Invalid or expired token',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '500': {
                        description: 'Failed to retrieve catalog',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                },
            },
            post: {
                tags: ['Admin'],
                summary: 'Create a catalog',
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/CreateCatalogRequest' },
                        },
                    },
                },
                responses: {
                    '201': {
                        description: 'Catalog created successfully',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        message: {
                                            type: 'string',
                                            example: 'Catalog created successfully',
                                        },
                                        catalog: { $ref: '#/components/schemas/Catalog' },
                                    },
                                },
                            },
                        },
                    },
                    '400': {
                        description: 'Validation failed',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ValidationErrorResponse' },
                            },
                        },
                    },
                    '401': {
                        description: 'Authentication token is required',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '403': {
                        description: 'Invalid or expired token',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '500': {
                        description: 'Failed to create catalog',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                },
            },
        },
        '/api/v1/admin/catalogs/{id}': {
            get: {
                tags: ['Admin'],
                summary: 'Get a catalog and everything inside it',
                description: 'Retrieves a catalog by ID along with all products inside it (including disabled ones).',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        description: 'Catalog UUID',
                        schema: { type: 'string', format: 'uuid' },
                    },
                ],
                responses: {
                    '200': {
                        description: 'Catalog retrieved successfully',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        message: {
                                            type: 'string',
                                            example: 'Catalog retrieved successfully',
                                        },
                                        catalog: { $ref: '#/components/schemas/Catalog' },
                                    },
                                },
                            },
                        },
                    },
                    '400': {
                        description: 'Validation failed',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ValidationErrorResponse' },
                            },
                        },
                    },
                    '401': {
                        description: 'Authentication token is required',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '403': {
                        description: 'Invalid or expired token',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '404': {
                        description: 'Catalog not found',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '500': {
                        description: 'Failed to retrieve catalog',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                },
            },
            put: {
                tags: ['Admin'],
                summary: 'Update a catalog',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        description: 'Catalog UUID',
                        schema: { type: 'string', format: 'uuid' },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/UpdateCatalogRequest' },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Catalog updated successfully',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        message: {
                                            type: 'string',
                                            example: 'Catalog updated successfully',
                                        },
                                        catalog: { $ref: '#/components/schemas/Catalog' },
                                    },
                                },
                            },
                        },
                    },
                    '400': {
                        description: 'Validation failed',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ValidationErrorResponse' },
                            },
                        },
                    },
                    '401': {
                        description: 'Authentication token is required',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '403': {
                        description: 'Invalid or expired token',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '404': {
                        description: 'Catalog not found',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '500': {
                        description: 'Failed to update catalog',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                },
            },
            delete: {
                tags: ['Admin'],
                summary: 'Delete a catalog',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        description: 'Catalog UUID',
                        schema: { type: 'string', format: 'uuid' },
                    },
                ],
                responses: {
                    '200': {
                        description: 'Catalog deleted successfully',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        message: {
                                            type: 'string',
                                            example: 'Catalog deleted successfully',
                                        },
                                    },
                                },
                            },
                        },
                    },
                    '400': {
                        description: 'Validation failed',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ValidationErrorResponse' },
                            },
                        },
                    },
                    '401': {
                        description: 'Authentication token is required',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '403': {
                        description: 'Invalid or expired token',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '404': {
                        description: 'Catalog not found',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '500': {
                        description: 'Failed to delete catalog',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                },
            },
        },
        '/api/v1/admin/create': {
            post: {
                tags: ['Admin'],
                summary: 'Create a product',
                security: [{ bearerAuth: [] }],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/CreateProductRequest' },
                        },
                    },
                },
                responses: {
                    '201': {
                        description: 'Product created successfully',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        message: {
                                            type: 'string',
                                            example: 'Product created successfully',
                                        },
                                        product: { $ref: '#/components/schemas/Product' },
                                    },
                                },
                            },
                        },
                    },
                    '400': {
                        description: 'Validation failed',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ValidationErrorResponse' },
                            },
                        },
                    },
                    '401': {
                        description: 'Authentication token is required',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '403': {
                        description: 'Invalid or expired token',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '500': {
                        description: 'Failed to create product',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                },
            },
        },
        '/api/v1/admin/{id}': {
            put: {
                tags: ['Admin'],
                summary: 'Update a product',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        description: 'Product UUID',
                        schema: { type: 'string', format: 'uuid' },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/UpdateProductRequest' },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Product updated successfully',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        message: {
                                            type: 'string',
                                            example: 'Product updated successfully',
                                        },
                                        product: { $ref: '#/components/schemas/Product' },
                                    },
                                },
                            },
                        },
                    },
                    '400': {
                        description: 'Validation failed',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ValidationErrorResponse' },
                            },
                        },
                    },
                    '401': {
                        description: 'Authentication token is required',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '403': {
                        description: 'Invalid or expired token',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '404': {
                        description: 'Product not found',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '500': {
                        description: 'Failed to update product',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                },
            },
            delete: {
                tags: ['Admin'],
                summary: 'Delete a product',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        description: 'Product UUID',
                        schema: { type: 'string', format: 'uuid' },
                    },
                ],
                responses: {
                    '200': {
                        description: 'Product deleted successfully',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        message: {
                                            type: 'string',
                                            example: 'Product deleted successfully',
                                        },
                                    },
                                },
                            },
                        },
                    },
                    '400': {
                        description: 'Validation failed',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ValidationErrorResponse' },
                            },
                        },
                    },
                    '401': {
                        description: 'Authentication token is required',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '403': {
                        description: 'Invalid or expired token',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '404': {
                        description: 'Product not found',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '500': {
                        description: 'Failed to delete product',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                },
            },
        },
        '/api/v1/admin/{id}/images': {
            post: {
                tags: ['Admin'],
                summary: 'Upload product images to Supabase Storage',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        description: 'Product UUID',
                        schema: { type: 'string', format: 'uuid' },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'multipart/form-data': {
                            schema: {
                                type: 'object',
                                required: ['images'],
                                properties: {
                                    images: {
                                        type: 'array',
                                        items: {
                                            type: 'string',
                                            format: 'binary',
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Images uploaded successfully',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        message: {
                                            type: 'string',
                                            example: 'Images uploaded successfully',
                                        },
                                        images: {
                                            type: 'array',
                                            items: { type: 'string' },
                                        },
                                        product: { $ref: '#/components/schemas/Product' },
                                    },
                                },
                            },
                        },
                    },
                    '400': {
                        description: 'Validation or file upload error',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '401': {
                        description: 'Authentication token is required',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '403': {
                        description: 'Invalid or expired token',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '404': {
                        description: 'Product not found',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '500': {
                        description: 'Failed to upload product images',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                },
            },
            delete: {
                tags: ['Admin'],
                summary: 'Delete a product image from Supabase Storage',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        description: 'Product UUID',
                        schema: { type: 'string', format: 'uuid' },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['imageUrl'],
                                properties: {
                                    imageUrl: {
                                        type: 'string',
                                        format: 'uri',
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Image deleted successfully',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        message: {
                                            type: 'string',
                                            example: 'Image deleted successfully',
                                        },
                                        product: { $ref: '#/components/schemas/Product' },
                                    },
                                },
                            },
                        },
                    },
                    '400': {
                        description: 'Validation failed',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ValidationErrorResponse' },
                            },
                        },
                    },
                    '401': {
                        description: 'Authentication token is required',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '403': {
                        description: 'Invalid or expired token',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '404': {
                        description: 'Product or image not found',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '500': {
                        description: 'Failed to delete product image',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                },
            },
        },
        '/api/v1/admin/{type}/{id}/status': {
            patch: {
                tags: ['Admin'],
                summary: 'Activate or disable a product or catalog',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: 'type',
                        in: 'path',
                        required: true,
                        description: 'Resource type (`product` or `catalog`)',
                        schema: {
                            type: 'string',
                            enum: ['product', 'catalog'],
                        },
                    },
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        description: 'Product or Catalog UUID',
                        schema: { type: 'string', format: 'uuid' },
                    },
                ],
                requestBody: {
                    required: false,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/UpdateStatusRequest' },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Status updated successfully',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '400': {
                        description: 'Validation failed',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ValidationErrorResponse' },
                            },
                        },
                    },
                    '401': {
                        description: 'Authentication token is required',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '403': {
                        description: 'Invalid or expired token',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '404': {
                        description: 'Product or catalog not found',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                    '500': {
                        description: 'Failed to update status',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                            },
                        },
                    },
                },
            },
        },
    },
};
