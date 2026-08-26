require('dotenv').config();
const connectDB = require('./config/db');
const User = require('./models/User');
const Storage = require('./models/Storage');
const Customer = require('./models/Customer');
const Production = require('./models/Production');
const Delivery = require('./models/Delivery');
const Shipment = require('./models/Shipment');

async function seed() {
  await connectDB();

  console.log('Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    Storage.deleteMany({}),
    Customer.deleteMany({}),
    Production.deleteMany({}),
    Delivery.deleteMany({}),
    Shipment.deleteMany({})
  ]);

  console.log('Creating users...');
  const producer = await User.create({
    name: 'Priya Producer',
    email: 'producer@demo.com',
    password: 'password123',
    role: 'producer'
  });
  const logistics = await User.create({
    name: 'Lakshman Logistics',
    email: 'logistics@demo.com',
    password: 'password123',
    role: 'logistics'
  });
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@demo.com',
    password: 'password123',
    role: 'admin'
  });
  const customerUser = await User.create({
    name: 'Chennai Steelworks',
    email: 'customer@demo.com',
    password: 'password123',
    role: 'customer',
    company: 'Chennai Steelworks'
  });

  console.log('Creating storage tank...');
  const tank = await Storage.create({
    facilityName: 'Chennai Production Hub',
    tankId: 'TANK-001',
    capacityKg: 5000,
    currentLevelKg: 1200,
    pressureBar: 350,
    temperatureC: 18,
    location: { lat: 13.0827, lng: 80.2707 } // Chennai
  });

  console.log('Creating customer...');
  const customer = await Customer.create({
    userId: customerUser._id,
    companyName: 'Chennai Steelworks',
    address: 'Ambattur Industrial Estate, Chennai',
    location: { lat: 13.1143, lng: 80.1548 },
    contactEmail: 'customer@demo.com'
  });

  console.log('Creating past production batches...');
  for (let i = 0; i < 5; i++) {
    await Production.create({
      plantId: 'PLANT-CHN-01',
      batchId: `BATCH-${1000 + i}`,
      quantityKg: 300 + i * 20,
      purity: 99.5,
      energySource: 'solar',
      costPerKg: 4.2,
      storageId: tank._id,
      loggedBy: producer._id
    });
  }

  console.log('Creating a sample route from storage to customer...');
  const route = [
    { lat: 13.0827, lng: 80.2707 },
    { lat: 13.09, lng: 80.24 },
    { lat: 13.1, lng: 80.2 },
    { lat: 13.108, lng: 80.17 },
    { lat: 13.1143, lng: 80.1548 }
  ];

  const shipment = await Shipment.create({
    shipmentCode: 'SHP-DEMO01',
    storageId: tank._id,
    customerId: customer._id,
    vehicleId: 'TN-01-AB-1234',
    driverName: 'Ravi Kumar',
    quantityKg: 200,
    route,
    currentLocation: route[0],
    currentWaypointIndex: 0,
    status: 'dispatched',
    dispatchedAt: new Date()
  });

  console.log('Creating past deliveries for forecasting history...');
  const today = new Date();
  for (let i = 14; i >= 1; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    await Delivery.create({
      shipmentId: shipment._id,
      customerId: customer._id,
      quantityOrderedKg: 150 + i * 3,
      quantityDeliveredKg: 150 + i * 3,
      deliveredAt: date
    });
  }

  console.log('\nSeed complete. Demo logins (all passwords: password123):');
  console.log('  Producer:  producer@demo.com');
  console.log('  Logistics: logistics@demo.com');
  console.log('  Admin:     admin@demo.com');
  console.log('  Customer:  customer@demo.com');

  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
