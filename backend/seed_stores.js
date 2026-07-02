const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const storesData = [
  { name: "Fresh Mart Grocery Store", email: "freshmart@example.com", address: "12 MG Road, Nashik, Maharashtra 422001", ownerId: 101 },
  { name: "Green Valley Super Market", email: "greenvalley@example.com", address: "45 College Road, Nashik, Maharashtra 422005", ownerId: 102 },
  { name: "Sunrise Electronics Hub", email: "sunriseelectronics@example.com", address: "89 Canada Corner, Nashik, Maharashtra 422002", ownerId: 103 },
  { name: "Royal Fashion Clothing Store", email: "royalfashion@example.com", address: "14 Gangapur Road, Nashik, Maharashtra 422013", ownerId: 104 },
  { name: "Smart Choice Book Centre", email: "smartbooks@example.com", address: "78 Sharanpur Road, Nashik, Maharashtra 422002", ownerId: 105 },
  { name: "Golden Home Furniture World", email: "goldenhome@example.com", address: "120 Satpur Road, Nashik, Maharashtra 422007", ownerId: 106 },
  { name: "Happy Kids Toy Collection", email: "happykids@example.com", address: "56 Indira Nagar, Nashik, Maharashtra 422009", ownerId: 107 },
  { name: "City Medical and Pharmacy", email: "citymedical@example.com", address: "33 Dwarka Circle, Nashik, Maharashtra 422011", ownerId: 108 },
  { name: "Bright Future Stationery Shop", email: "brightfuture@example.com", address: "17 CIDCO, Nashik, Maharashtra 422009", ownerId: 109 },
  { name: "Prime Sports Equipment Store", email: "primesports@example.com", address: "92 Mumbai Naka, Nashik, Maharashtra 422001", ownerId: 110 },
  { name: "Elite Mobile Accessories Shop", email: "elitemobile@example.com", address: "61 Panchavati, Nashik, Maharashtra 422003", ownerId: 111 },
  { name: "Organic Fresh Fruits Market", email: "organicfresh@example.com", address: "88 Jail Road, Nashik, Maharashtra 422101", ownerId: 112 },
  { name: "Classic Footwear Collection", email: "classicfootwear@example.com", address: "29 Trimbak Road, Nashik, Maharashtra 422007", ownerId: 113 },
  { name: "Trendy Lifestyle Shopping Hub", email: "trendylifestyle@example.com", address: "101 Untwadi Road, Nashik, Maharashtra 422008", ownerId: 114 },
  { name: "Modern Kitchen Appliance Store", email: "modernkitchen@example.com", address: "63 Nashik Road, Nashik, Maharashtra 422101", ownerId: 115 },
  { name: "Supreme Hardware Solutions", email: "supremehardware@example.com", address: "50 Ambad MIDC, Nashik, Maharashtra 422010", ownerId: 116 },
  { name: "Galaxy Computer Sales Centre", email: "galaxycomputers@example.com", address: "22 Ashok Stambh, Nashik, Maharashtra 422002", ownerId: 117 },
  { name: "Paradise Bakery and Cafe Shop", email: "paradisebakery@example.com", address: "11 Mahatma Nagar, Nashik, Maharashtra 422007", ownerId: 118 },
  { name: "Silver Line Gift Gallery Store", email: "silverline@example.com", address: "73 CBS, Nashik, Maharashtra 422002", ownerId: 119 },
  { name: "Universal Daily Needs Store", email: "universalneeds@example.com", address: "99 Deolali Camp, Nashik, Maharashtra 422401", ownerId: 120 }
];

async function main() {
  console.log("Starting bulk insert of 20 stores...");
  
  const hashedPassword = await bcrypt.hash("Owner@1234", 10);

  // 1. Create the Owners first (101 to 120)
  for (const store of storesData) {
    const ownerId = store.ownerId;
    await prisma.user.upsert({
      where: { id: ownerId },
      update: {},
      create: {
        id: ownerId,
        name: `Owner Of ${store.name}`,
        email: `owner${ownerId}@example.com`,
        password: hashedPassword,
        address: store.address,
        role: "STORE_OWNER"
      }
    });
  }
  console.log("✅ 20 Store Owners created.");

  // 2. Create the Stores
  for (const store of storesData) {
    await prisma.store.upsert({
      where: { email: store.email },
      update: {},
      create: {
        name: store.name,
        email: store.email,
        address: store.address,
        ownerId: store.ownerId
      }
    });
  }
  console.log("✅ 20 Stores created.");
}

main()
  .then(async () => {
    await prisma.$disconnect();
    process.exit(0);
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
