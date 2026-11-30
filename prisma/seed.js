import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';
import { register } from 'tsx/esm/api';

register();

const { PrismaClient } = await import('../generated/prisma/client.ts');
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is required to seed the database.');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const dummyCatalogs = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    name: 'Electronics',
    desc: 'Audio gear, smart gadgets, and everyday tech essentials.',
    status: 'ACTIVE',
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    name: 'Home & Kitchen',
    desc: 'Modern appliances and cookware for daily living.',
    status: 'ACTIVE',
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    name: 'Office Accessories',
    desc: 'Ergonomic desk tools and workspace upgrades.',
    status: 'ACTIVE',
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    name: 'Seasonal Clearance',
    desc: 'Archived promotional catalog currently disabled.',
    status: 'DISABLED',
  },
];

const dummyProducts = [
  {
    id: '22222222-2222-4222-8222-222222222201',
    name: 'Wireless Noise-Cancelling Headphones',
    images: ['https://placehold.co/600x400?text=Wireless+Headphones'],
    price: '149.99',
    desc: 'Over-ear Bluetooth headphones with 30-hour battery life.',
    status: 'ACTIVE',
    catalogId: '11111111-1111-4111-8111-111111111101',
  },
  {
    id: '22222222-2222-4222-8222-222222222202',
    name: '4K USB-C Hub',
    images: ['https://placehold.co/600x400?text=USB-C+Hub'],
    price: '45.00',
    desc: '7-in-1 aluminum USB-C adapter with HDMI and PD charging.',
    status: 'ACTIVE',
    catalogId: '11111111-1111-4111-8111-111111111101',
  },
  {
    id: '22222222-2222-4222-8222-222222222203',
    name: 'Smart Fitness Watch (Discontinued)',
    images: ['https://placehold.co/600x400?text=Smart+Watch'],
    price: '89.50',
    desc: 'Previous-generation fitness tracker.',
    status: 'DISABLED',
    catalogId: '11111111-1111-4111-8111-111111111101',
  },
  {
    id: '22222222-2222-4222-8222-222222222204',
    name: 'Stainless Steel Electric Kettle',
    images: ['https://placehold.co/600x400?text=Electric+Kettle'],
    price: '54.99',
    desc: '1.7L rapid-boil kettle with auto shut-off.',
    status: 'ACTIVE',
    catalogId: '11111111-1111-4111-8111-111111111102',
  },
  {
    id: '22222222-2222-4222-8222-222222222205',
    name: 'Ceramic Pour-Over Coffee Set',
    images: ['https://placehold.co/600x400?text=Coffee+Set'],
    price: '38.25',
    desc: 'Handcrafted ceramic dripper and matching carafe.',
    status: 'ACTIVE',
    catalogId: '11111111-1111-4111-8111-111111111102',
  },
  {
    id: '22222222-2222-4222-8222-222222222206',
    name: 'Ergonomic Aluminum Laptop Stand',
    images: ['https://placehold.co/600x400?text=Laptop+Stand'],
    price: '39.99',
    desc: 'Foldable laptop riser for improved posture.',
    status: 'ACTIVE',
    catalogId: '11111111-1111-4111-8111-111111111103',
  },
  {
    id: '22222222-2222-4222-8222-222222222207',
    name: 'Mechanical Wireless Keyboard',
    images: ['https://placehold.co/600x400?text=Mechanical+Keyboard'],
    price: '112.00',
    desc: 'Compact 75% hot-swappable mechanical keyboard.',
    status: 'ACTIVE',
    catalogId: '11111111-1111-4111-8111-111111111103',
  },
  {
    id: '22222222-2222-4222-8222-222222222208',
    name: 'Winter Holiday Gift Box',
    images: ['https://placehold.co/600x400?text=Gift+Box'],
    price: '65.00',
    desc: 'Bundled seasonal gift pack under a disabled catalog.',
    status: 'ACTIVE',
    catalogId: '11111111-1111-4111-8111-111111111104',
  },
  {
    id: '22222222-2222-4222-8222-222222222209',
    name: 'Minimalist Canvas Tote Bag',
    images: ['https://placehold.co/600x400?text=Canvas+Tote'],
    price: '24.50',
    desc: 'Standalone active product without a catalog.',
    status: 'ACTIVE',
    catalogId: null,
  },
  {
    id: '22222222-2222-4222-8222-222222222210',
    name: 'Legacy Phone Dock',
    images: ['https://placehold.co/600x400?text=Phone+Dock'],
    price: '19.99',
    desc: 'Disabled standalone product for testing inventory stats.',
    status: 'DISABLED',
    catalogId: null,
  },
];

async function main() {
  const hashedPassword = await bcrypt.hash('password123', 10);

  const user = await prisma.user.upsert({
    where: {
      email: 'admin@email.com',
    },
    update: {},
    create: {
      email: 'admin@email.com',
      password: hashedPassword,
    },
  });

  for (const catalog of dummyCatalogs) {
    await prisma.catalog.upsert({
      where: { id: catalog.id },
      update: {},
      create: catalog,
    });
  }

  for (const product of dummyProducts) {
    await prisma.product.upsert({
      where: { id: product.id },
      update: {},
      create: product,
    });
  }

  console.log('Seeded admin user (or kept existing):', user.email);
  console.log(`Seeded ${dummyCatalogs.length} catalogs and ${dummyProducts.length} products.`);
}

try {
  await main();
} catch (error) {
  console.error('Seeding failed:', error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
