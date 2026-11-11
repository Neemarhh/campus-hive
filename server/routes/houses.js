const express = require("express");
const House = require("../models/House");
const Room = require("../models/Room");
const { protect } = require("../middleware/auth");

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

module.exports = router;