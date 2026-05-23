import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create subscription plans
  const freePlan = await prisma.subscriptionPlan.create({
    data: {
      name: 'Free',
      slug: 'free',
      description: 'Paket gratis untuk memulai bisnis',
      price_monthly: 0,
      price_yearly: 0,
      max_outlets: 1,
      max_users: 1,
      max_products: 50,
    },
  });

  const basicPlan = await prisma.subscriptionPlan.create({
    data: {
      name: 'Basic',
      slug: 'basic',
      description: 'Untuk UMKM yang ingin mengelola inventory dan laporan',
      price_monthly: 99000,
      price_yearly: 990000,
      max_outlets: 1,
      max_users: 3,
      max_products: 500,
    },
  });

  const proPlan = await prisma.subscriptionPlan.create({
    data: {
      name: 'Pro',
      slug: 'pro',
      description: 'Untuk bisnis yang membutuhkan QRIS dan loyalty program',
      price_monthly: 199000,
      price_yearly: 1990000,
      max_outlets: 3,
      max_users: 10,
      max_products: 5000,
    },
  });

  const businessPlan = await prisma.subscriptionPlan.create({
    data: {
      name: 'Business',
      slug: 'business',
      description: 'Multi-outlet dengan stock transfer dan laporan lengkap',
      price_monthly: 399000,
      price_yearly: 3990000,
      max_outlets: 10,
      max_users: 50,
      max_products: 50000,
    },
  });

  const enterprisePlan = await prisma.subscriptionPlan.create({
    data: {
      name: 'Enterprise',
      slug: 'enterprise',
      description: 'Akses API, white-label, dan custom domain',
      price_monthly: 999000,
      price_yearly: 9990000,
      max_outlets: 100,
      max_users: 500,
      max_products: 999999,
    },
  });

  // Create feature flags for plans
  const features = [
    { key: 'pos.basic', plans: [freePlan, basicPlan, proPlan, businessPlan, enterprisePlan] },
    { key: 'inventory.basic', plans: [basicPlan, proPlan, businessPlan, enterprisePlan] },
    { key: 'reports.basic', plans: [basicPlan, proPlan, businessPlan, enterprisePlan] },
    { key: 'whatsapp.receipt', plans: [basicPlan, proPlan, businessPlan, enterprisePlan] },
    { key: 'payment.qris.dynamic', plans: [proPlan, businessPlan, enterprisePlan] },
    { key: 'loyalty.basic', plans: [proPlan, businessPlan, enterprisePlan] },
    { key: 'employee.management', plans: [proPlan, businessPlan, enterprisePlan] },
    { key: 'multi_outlet', plans: [businessPlan, enterprisePlan] },
    { key: 'inventory.transfer', plans: [businessPlan, enterprisePlan] },
    { key: 'reports.advanced', plans: [businessPlan, enterprisePlan] },
    { key: 'api.access', plans: [enterprisePlan] },
    { key: 'white_label', plans: [enterprisePlan] },
    { key: 'custom_domain', plans: [enterprisePlan] },
    // Fitur tambahan
    { key: 'whatsapp.automation', plans: [businessPlan, enterprisePlan] },
    { key: 'purchase_order', plans: [businessPlan, enterprisePlan] },
    { key: 'kitchen_display', plans: [proPlan, businessPlan, enterprisePlan] },
    { key: 'customer_display', plans: [proPlan, businessPlan, enterprisePlan] },
    { key: 'accounting.export', plans: [businessPlan, enterprisePlan] },
    { key: 'payment.duitku', plans: [proPlan, businessPlan, enterprisePlan] },
  ];

  for (const feature of features) {
    for (const plan of feature.plans) {
      await prisma.featureFlag.create({
        data: {
          plan_id: plan.id,
          feature_key: feature.key,
          is_enabled: true,
        },
      });
    }
  }

  // Create demo tenant
  const demoTenant = await prisma.tenant.create({
    data: {
      name: 'Toko Demo RuangKasir',
      slug: 'toko-demo',
      email: 'demo@ruangkasir.com',
      phone: '08123456789',
      address: 'Jl. Contoh No. 1, Jakarta',
    },
  });

  // Create tenant subscription (Pro plan)
  await prisma.tenantSubscription.create({
    data: {
      tenant_id: demoTenant.id,
      plan_id: proPlan.id,
      status: 'active',
      expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
    },
  });

  // Create default outlet
  const outlet = await prisma.outlet.create({
    data: {
      tenant_id: demoTenant.id,
      name: 'Outlet Utama',
      address: 'Jl. Contoh No. 1, Jakarta',
      phone: '08123456789',
    },
  });

  // Hash password
  const password = await bcrypt.hash('password123', 12);

  // Create super admin (no tenant)
  await prisma.user.create({
    data: {
      email: 'superadmin@ruangkasir.com',
      password,
      name: 'Super Admin',
      role: UserRole.super_admin,
    },
  });

  // Create demo users
  const users = [
    { email: 'owner@demo.ruangkasir.com', name: 'Pak Budi (Owner)', role: UserRole.owner },
    { email: 'manager@demo.ruangkasir.com', name: 'Bu Siti (Manager)', role: UserRole.manager },
    { email: 'kasir@demo.ruangkasir.com', name: 'Andi (Kasir)', role: UserRole.cashier },
    { email: 'inventory@demo.ruangkasir.com', name: 'Dedi (Inventory)', role: UserRole.inventory_staff },
    { email: 'akuntan@demo.ruangkasir.com', name: 'Rini (Akuntan)', role: UserRole.accountant },
  ];

  for (const userData of users) {
    await prisma.user.create({
      data: {
        tenant_id: demoTenant.id,
        outlet_id: outlet.id,
        email: userData.email,
        password,
        name: userData.name,
        role: userData.role,
      },
    });
  }

  // Create categories
  const categories = ['Makanan', 'Minuman', 'Snack', 'Rokok', 'Kebutuhan Rumah'];
  const createdCategories: Record<string, string> = {};

  for (const cat of categories) {
    const created = await prisma.category.create({
      data: {
        tenant_id: demoTenant.id,
        name: cat,
      },
    });
    createdCategories[cat] = created.id;
  }

  // Create units
  const units = [
    { name: 'Pcs', symbol: 'pcs' },
    { name: 'Kilogram', symbol: 'kg' },
    { name: 'Liter', symbol: 'L' },
    { name: 'Bungkus', symbol: 'bks' },
    { name: 'Botol', symbol: 'btl' },
  ];
  const createdUnits: Record<string, string> = {};

  for (const unit of units) {
    const created = await prisma.unit.create({
      data: {
        tenant_id: demoTenant.id,
        name: unit.name,
        symbol: unit.symbol,
      },
    });
    createdUnits[unit.name] = created.id;
  }

  // Create products
  const products = [
    { sku: 'MKN-001', name: 'Nasi Goreng', category: 'Makanan', unit: 'Pcs', cost: 8000, sell: 15000, stock: 100 },
    { sku: 'MKN-002', name: 'Mie Goreng', category: 'Makanan', unit: 'Pcs', cost: 5000, sell: 12000, stock: 80 },
    { sku: 'MNM-001', name: 'Es Teh Manis', category: 'Minuman', unit: 'Pcs', cost: 2000, sell: 5000, stock: 200 },
    { sku: 'MNM-002', name: 'Kopi Hitam', category: 'Minuman', unit: 'Pcs', cost: 3000, sell: 8000, stock: 150 },
    { sku: 'SNK-001', name: 'Keripik Singkong', category: 'Snack', unit: 'Bungkus', cost: 3000, sell: 5000, stock: 50 },
    { sku: 'SNK-002', name: 'Kacang Goreng', category: 'Snack', unit: 'Bungkus', cost: 4000, sell: 7000, stock: 40 },
    { sku: 'RKK-001', name: 'Sampo Sachet', category: 'Kebutuhan Rumah', unit: 'Pcs', cost: 1000, sell: 2000, stock: 300 },
    { sku: 'MNM-003', name: 'Air Mineral 600ml', category: 'Minuman', unit: 'Botol', cost: 2000, sell: 4000, stock: 500 },
  ];

  for (const product of products) {
    await prisma.product.create({
      data: {
        tenant_id: demoTenant.id,
        category_id: createdCategories[product.category],
        unit_id: createdUnits[product.unit],
        sku: product.sku,
        name: product.name,
        cost_price: product.cost,
        sell_price: product.sell,
        stock: product.stock,
        min_stock: 10,
      },
    });
  }

  // Create customers
  await prisma.customer.create({
    data: {
      tenant_id: demoTenant.id,
      name: 'Pelanggan Umum',
      phone: '08100000000',
    },
  });

  await prisma.customer.create({
    data: {
      tenant_id: demoTenant.id,
      name: 'Ibu Ratna',
      phone: '08111222333',
      email: 'ratna@email.com',
      loyalty_points: 150,
    },
  });

  // Create supplier
  await prisma.supplier.create({
    data: {
      tenant_id: demoTenant.id,
      name: 'PT Distributor Utama',
      contact_name: 'Pak Hendra',
      phone: '08199887766',
      email: 'hendra@distributor.com',
      address: 'Jl. Industri No. 5, Tangerang',
    },
  });

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
