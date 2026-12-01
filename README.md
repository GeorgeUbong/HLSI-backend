# HLSI Backend

HLSI Backend is a TypeScript REST API for managing a product inventory and its catalogs. It is built with Express, PostgreSQL, and Prisma ORM 7. The API provides public product/catalog reads, JWT-protected admin operations, inventory statistics, and product image storage through Supabase.

## Features

- Public endpoints for active products and catalogs
- Admin login with JWT authentication
- Admin catalog and product management, including activation/deactivation
- Inventory statistics
- Product image upload and removal using Supabase Storage
- Interactive API documentation at `/api-docs`

## Project structure

```text
.
├── prisma/
│   ├── migrations/        # Committed database migrations
│   ├── schema.prisma      # User, Catalog, and Product models
│   └── seed.js            # Development sample data
├── generated/prisma/      # Generated Prisma Client (created by Prisma)
├── src/
│   ├── controllers/       # Public and admin request handlers
│   ├── docs/              # Swagger/OpenAPI specification
│   ├── lib/               # Prisma and Supabase clients
│   ├── middlewares/       # JWT authentication and image upload
│   ├── routes/            # Public and admin API routes
│   ├── types/             # Express type extensions
│   ├── utils/             # Request validation
│   └── index.ts           # Express application entry point
├── prisma7.config.js      # Prisma CLI configuration
├── prisma7.config.ts      # TypeScript version of the Prisma configuration
└── package.json
```

## Requirements

- Node.js and npm
- A PostgreSQL database
- A Supabase project with a Storage bucket for product images

## Setup

Install the dependencies:

```bash
npm install
```

Create a `.env` file in the project root and set the following values:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public"
JWT_SECRET="replace-with-a-long-random-secret"
CORS_ORIGINS="http://localhost:5173"
SUPABASE_URL="https://YOUR_PROJECT.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
SUPABASE_BUCKET="your-storage-bucket"
```

`DATABASE_URL`, `JWT_SECRET`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` are required by the application. `SUPABASE_BUCKET` is required for image operations. `CORS_ORIGINS` is a comma-separated list of allowed browser origins, and `PORT` is optional (defaults to `3000`). Keep `.env` and the Supabase service-role key private; do not expose the service-role key in client-side code.

## Database and Prisma

Prisma reads the PostgreSQL connection string from `DATABASE_URL`. The schema is in `prisma/schema.prisma`, migrations are stored in `prisma/migrations/`, and the Prisma Client is generated into `generated/prisma/`.

Generate the client:

```bash
npx prisma generate
```

Apply the existing migrations to your development database:

```bash
npx prisma migrate dev
```

When you change the Prisma schema, create and apply a named migration, then regenerate the client:

```bash
npx prisma migrate dev --name describe_your_change
npx prisma generate
```

The Prisma CLI loads this repository's Prisma configuration automatically. To load the optional sample admin, catalogs, and products from `prisma/seed.js`, run:

```bash
npx prisma db seed
```

Only use `migrate dev` with a development database. For production deployments, apply committed migrations with `npx prisma migrate deploy`.

## Run locally

Start the API in development mode:

```bash
npm run dev
```

The server listens on port `3000` unless `PORT` is set. The root route (`/`) returns a simple service status response.

## Deploy on Render

This repository includes a `render.yaml` Blueprint. In Render, create a new Blueprint service from this repository. It uses:

```text
Build command: npm run render-build
Start command: npm start
```

The build command installs locked dependencies, generates Prisma Client, compiles TypeScript, and applies committed Prisma migrations. Set these Render environment variables before the first deploy:

```text
DATABASE_URL
JWT_SECRET
SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
SUPABASE_BUCKET
CORS_ORIGINS
```

Render supplies `PORT` automatically. Set `CORS_ORIGINS` to the comma-separated URL(s) of the frontend(s) allowed to call this API.

## API documentation and routes

With the server running, open [http://localhost:3000/api-docs](http://localhost:3000/api-docs) for interactive Swagger documentation. The raw OpenAPI document is available at `/api-docs.json`.

The API is versioned under `/api/v1`:

- Public: `GET /products`, `GET /catalogs`, and `GET /catalogs/:id`
- Admin: `/admin/login` issues a JWT; the remaining catalog, product, image, status, and statistics operations require a bearer token

For admin endpoints, send the token in the `Authorization: Bearer <token>` header.
