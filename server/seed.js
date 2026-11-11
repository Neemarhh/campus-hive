require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const House = require("./models/House");
const Room = require("./models/Room");

const img = (t) => `https://placehold.co/600x400?text=${encodeURIComponent(t)}`;

// Replace these two with coordinates near your school (right-click the map in Google Maps)
const BASE_LAT = 9.0;
const BASE_LNG = 7.0;

const houses = [
  {
    name: "Grace Heritage Lodge", address: "No. 14 Unity Avenue, Phase 2 Estate",
    distanceKm: 0.4, offset: 0.002, status: "approved", fee: 5000,
    feeCovers: ["Agent fee", "Security", "Maintenance"],
    facilities: [
      "24-hour light (generator backup)",
      "Borehole water available",
      "High security with gateman",
      "Parking space",
      "Common room",
      "Study garden",
    ],
    rooms: [
      { type: "self-contain", price: 220000, status: "vacant" },
      { type: "single room", price: 130000, status: "vacant" },
      { type: "single room", price: 130000, status: "taken" },
    ],
  },
  {
    name: "Bright Future Hostel", address: "Plot 22 Independence Crescent, Behind Main Gate",
    distanceKm: 1.2, offset: 0.008, status: "approved", fee: 7000,
    feeCovers: ["Agent fee", "Security", "Maintenance", "Light fee"],
    facilities: [
      "Generator provided at night (light fee included)",
      "Water available",
      "Gateman at night",
      "Shared kitchen",
      "Common room",
    ],
    rooms: [
      { type: "shared room", price: 70000, status: "vacant" },
      { type: "shared room", price: 70000, status: "taken" },
      { type: "single room", price: 110000, status: "vacant" },
    ],
  },
  {
    name: "Emerald Court Apartments", address: "5 Federal Road, Opposite Campus Gate",
    distanceKm: 2.5, offset: 0.02, status: "under_review", fee: 6000,
    feeCovers: ["Agent fee", "Security", "Maintenance"],
    facilities: [
      "24-hour light (solar and generator)",
      "Water available",
      "High security with CCTV",
      "Parking lot",
      "Garden",
    ],
    rooms: [
      { type: "self-contain", price: 250000, status: "vacant" },
      { type: "single room", price: 150000, status: "vacant" },
    ],
  },
  {
    name: "Divine Favour Rooms", address: "Block C, Off Market Road",
    distanceKm: 3.8, offset: 0.03, status: "waiting_landlord", fee: 4000,
    feeCovers: ["Agent fee", "Maintenance"],
    facilities: [
      "Light from national grid only (no generator)",
      "Water available",
      "Basic security",
    ],
    rooms: [
      { type: "single room", price: 90000, status: "vacant" },
      { type: "shared room", price: 60000, status: "vacant" },
    ],
  },
  {
    name: "Rosewood Student Villa", address: "17 Maple Close, Staff Quarters Extension",
    distanceKm: 0.9, offset: 0.006, status: "approved", fee: 8000,
    feeCovers: ["Agent fee", "Security", "Maintenance", "Light fee"],
    facilities: [
      "24-hour light (generator provided, light fee included)",
      "Borehole water available",
      "High security with CCTV",
      "Parking space",
      "Study garden",
      "Common room",
    ],
    rooms: [
      { type: "self-contain", price: 300000, status: "vacant" },
      { type: "self-contain", price: 300000, status: "taken" },
    ],
  },
];

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  await Room.deleteMany();
  await House.deleteMany();
  await User.deleteMany();

  const password = await bcrypt.hash("demo1234", 10);

  await User.create({ name: "Demo Admin", email: "admin@campushive.test", phone: "08000000001", password, role: "admin" });
  const agent = await User.create({ name: "Ibrahim Musa", email: "agent@campushive.test", phone: "08000000002", password, role: "agent" });
  await User.create({ name: "Amina Yusuf", email: "student@campushive.test", phone: "08000000003", password, role: "student", school: "Greenfield University" });

  const landlord = { name: "Alhaji Sample Owner", email: "landlord@campushive.test", phone: "08000000004" };

  for (const h of houses) {
    const house = await House.create({
      agent: agent._id,
      name: h.name,
      address: h.address,
      school: "Greenfield University",
      distanceKm: h.distanceKm,
      lat: BASE_LAT + h.offset,
      lng: BASE_LNG + h.offset,
      facilities: h.facilities,
      images: [img(h.name)],
      fee: h.fee,
      feeCovers: h.feeCovers,
      landlord,
      ownershipDocument: img("Ownership document"),
      landlordConfirmed: h.status !== "waiting_landlord",
      status: h.status,
    });

    await Room.create(h.rooms.map((r) => ({ ...r, house: house._id })));
  }

  console.log("Demo data created");
  process.exit();
};

run().catch((err) => { console.log(err.message); process.exit(1); });