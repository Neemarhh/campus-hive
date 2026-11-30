const express = require("express");
const crypto = require("crypto");
const House = require("../models/House");
const Room = require("../models/Room");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");
const { protect, allowRoles } = require("../middleware/auth");

const router = express.Router();

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Students: list approved houses, with search and filters
router.get("/", protect, async (req, res) => {
  try {
    const { search, school, maxDistance, minPrice, maxPrice, type, availability } = req.query;

    const houseFilter = { status: "approved" };
    if (school) houseFilter.school = new RegExp(escapeRegex(school), "i");
    if (maxDistance) houseFilter.distanceKm = { $lte: Number(maxDistance) };
    if (search) {
      const re = new RegExp(escapeRegex(search), "i");
      houseFilter.$or = [{ name: re }, { address: re }];
    }

    const houses = await House.find(houseFilter)
      .select("-landlord -ownershipDocument -landlordConfirmed -adminReview")
      .populate("agent", "name phone")
      .sort({ distanceKm: 1 });

    const roomFilterOn = type || availability || minPrice || maxPrice;
    const result = [];

    for (const h of houses) {
      const roomFilter = { house: h._id };
      if (type) roomFilter.type = type;
      if (availability) roomFilter.status = availability;
      if (minPrice || maxPrice) {
        roomFilter.price = {};
        if (minPrice) roomFilter.price.$gte = Number(minPrice);
        if (maxPrice) roomFilter.price.$lte = Number(maxPrice);
      }

      const rooms = await Room.find(roomFilter).select("type price status peoplePerRoom");
      if (roomFilterOn && rooms.length === 0) continue;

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

    const token = crypto.randomBytes(32).toString("hex");

    const house = await House.create({
      agent: req.user.id,
      name, address, school, distanceKm, lat, lng,
      facilities, images, video, fee, feeCovers,
      landlord, ownershipDocument,
      landlordToken: token,
    });

    await Room.create(
      rooms.map((r) => ({
        type: r.type,
        price: r.price,
        peoplePerRoom: r.peoplePerRoom || 1,
        house: house._id,
      }))
    );

    try {
      const agentUser = await User.findById(req.user.id);
      await sendEmail({
        to: landlord.email,
        subject: `Please confirm your house listing: ${name}`,
        html: `
          <p>Hello ${landlord.name || ""},</p>
          <p>${agentUser.name} has listed your house <b>${name}</b> (${address}) on Campus Hive.</p>
          <p>Please confirm whether this is correct:</p>
          <p><a href="${process.env.CLIENT_URL}/landlord/${token}">Review and respond</a></p>
          <p>If you did not authorise this listing, choose Deny on that page.</p>
        `,
      });
    } catch (mailErr) {
      console.log("Email failed:", mailErr.message);
    }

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

// One approved house, with its rooms and agent
router.get("/:id", protect, async (req, res) => {
  try {
    const house = await House.findOne({ _id: req.params.id, status: "approved" })
      .select("-landlord -ownershipDocument -landlordConfirmed -adminReview")
      .populate("agent", "name phone");

    if (!house) {
      return res.status(404).json({ message: "House not found" });
    }

    const rooms = await Room.find({ house: house._id }).select("type price status peoplePerRoom");
    res.json({ ...house.toObject(), rooms });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;