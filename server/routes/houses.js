const express = require("express");
const House = require("../models/House");
const Room = require("../models/Room");
const { protect, allowRoles } = require("../middleware/auth");

const router = express.Router();

router.get("/", protect, async (req, res) => {
  try {
    const houses = await House.find({ status: "approved" })
      .select("-landlord -ownershipDocument -landlordConfirmed")
      .populate("agent", "name phone");

    const result = [];
    for (const h of houses) {
      const rooms = await Room.find({ house: h._id }).select("type price status");
      result.push({ ...h.toObject(), rooms });
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Agent adds a house with its rooms
router.post("/", protect, allowRoles("agent"), async (req, res) => {
  try {
    const {
      name, address, school, distanceKm, lat, lng,
      facilities, images, video, fee, feeCovers,
      landlord, ownershipDocument, rooms,
    } = req.body;

    if (!name || !address || !school || !landlord?.email || !ownershipDocument) {
      return res.status(400).json({ message: "Please fill in all required details" });
    }
    if (!rooms || rooms.length === 0) {
      return res.status(400).json({ message: "Add at least one room" });
    }

    const house = await House.create({
      agent: req.user.id,
      name, address, school, distanceKm, lat, lng,
      facilities, images, video, fee, feeCovers,
      landlord, ownershipDocument,
    });

    await Room.create(
      rooms.map((r) => ({ type: r.type, price: r.price, house: house._id }))
    );

    res.status(201).json({
      message: "House submitted. Waiting for landlord confirmation.",
      id: house._id,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Agent sees their own houses and the status of each
router.get("/mine", protect, allowRoles("agent"), async (req, res) => {
  try {
    const houses = await House.find({ agent: req.user.id }).sort({ createdAt: -1 });
    const result = [];
    for (const h of houses) {
      const rooms = await Room.find({ house: h._id });
      result.push({ ...h.toObject(), rooms });
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;