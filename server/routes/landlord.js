const express = require("express");
const House = require("../models/House");
const Room = require("../models/Room");

const router = express.Router();

// Landlord opens the link and sees a summary of the listing
router.get("/:token", async (req, res) => {
  try {
    const house = await House.findOne({
      landlordToken: req.params.token,
      status: "waiting_landlord",
    })
      .select("name address images facilities fee feeCovers agent")
      .populate("agent", "name phone");

    if (!house) {
      return res.status(404).json({ message: "This link is invalid or has already been used" });
    }

    const rooms = await Room.find({ house: house._id }).select("type price peoplePerRoom");
    res.json({ ...house.toObject(), rooms });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Landlord clicks Confirm or Deny
router.post("/:token/respond", async (req, res) => {
  try {
    const { decision } = req.body;
    if (!["confirm", "deny"].includes(decision)) {
      return res.status(400).json({ message: "Choose confirm or deny" });
    }

    const house = await House.findOne({
      landlordToken: req.params.token,
      status: "waiting_landlord",
    }).select("+landlordToken");

    if (!house) {
      return res.status(404).json({ message: "This link is invalid or has already been used" });
    }

    if (decision === "confirm") {
      house.landlordConfirmed = true;
      house.status = "under_review";
    } else {
      house.status = "rejected";
    }
    house.landlordToken = undefined;
    await house.save();

    res.json({
      message: decision === "confirm"
        ? "Thank you. The listing is now with the admin for review."
        : "The listing has been rejected.",
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;