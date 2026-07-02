const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  const hashedPassword = await bcrypt.hash("Admin@1234", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      name: "System Administrator User",
      email: "admin@example.com",
      password: hashedPassword,
      address: "123 Admin Street, System City",
      role: "ADMIN",
    },
  });

  const normalUser = await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: {
      name: "Normal User Account Testing",
      email: "user@example.com",
      password: hashedPassword,
      address: "456 User Lane, Normal Town",
      role: "USER",
    },
  });

  const storeOwner = await prisma.user.upsert({
    where: { email: "owner@example.com" },
    update: {},
    create: {
      name: "Store Owner Account Testing",
      email: "owner@example.com",
      password: hashedPassword,
      address: "789 Owner Blvd, Business City",
      role: "STORE_OWNER",
    },
  });

  console.log(`✅ Admin user seeded: ${admin.email}`);
  console.log(`✅ Normal User seeded: ${normalUser.email}`);
  console.log(`✅ Store Owner seeded: ${storeOwner.email}`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error("❌ Seed error:", e);
    await prisma.$disconnect();
    process.exit(1);
  });
