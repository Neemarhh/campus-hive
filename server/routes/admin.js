const express = require("express");
const House = require("../models/House");
const Room = require("../models/Room");
const { protect, allowRoles } = require("../middleware/auth");

const router = express.Router();

// Every route in this file is for admins only
router.use(protect, allowRoles("admin"));

// Houses waiting for review, with the private details
router.get("/pending", async (req, res) => {
  try {
    const houses = await House.find({ status: "under_review" })
      .populate("agent", "name email phone")
      .sort({ createdAt: 1 });

    const result = [];
    for (const h of houses) {
      const rooms = await Room.find({ house: h._id }).select("type price status peoplePerRoom");
      result.push({ ...h.toObject(), rooms });
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Approve or reject a house
router.post("/houses/:id/decision", async (req, res) => {
  try {
    const { decision, checklist, note } = req.body;

    if (!["approve", "reject"].includes(decision)) {
      return res.status(400).json({ message: "Choose approve or reject" });
    }

    const house = await House.findOne({ _id: req.params.id, status: "under_review" });
    if (!house) {
      return res.status(404).json({ message: "House not found or not waiting for review" });
    }

    const c = checklist || {};

    if (decision === "approve") {
      const allTicked = c.documentMatches && c.addressMatches && c.picturesReal && c.feesComplete;
      if (!allTicked) {
        return res.status(400).json({ message: "Tick every item on the checklist before approving" });
      }
      house.status = "approved";
    } else {
      if (!note) {
        return res.status(400).json({ message: "Please give a reason for rejecting" });
      }
      house.status = "rejected";
    }

    house.adminReview = {
      checklist: c,
      note,
      reviewedBy: req.user.id,
      reviewedAt: new Date(),
    };
    await house.save();

    res.json({ message: decision === "approve" ? "House approved and now live" : "House rejected" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;