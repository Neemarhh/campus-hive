const express = require("express");
const House = require("../models/House");
const Room = require("../models/Room");
const { protect, allowRoles } = require("../middleware/auth");

const router = express.Router();

router.patch("/:id/status", protect, allowRoles("agent"), async (req, res) => {
  try {
    const { status, tenant, rentDueDate } = req.body;

    if (!["vacant", "taken"].includes(status)) {
      return res.status(400).json({ message: "Status must be vacant or taken" });
    }

    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    // The agent can only change rooms in their own houses
    const house = await House.findOne({ _id: room.house, agent: req.user.id });
    if (!house) {
      return res.status(403).json({ message: "This room is not in one of your houses" });
    }

    if (status === "taken") {
      if (!tenant?.name || !tenant?.email || !rentDueDate) {
        return res.status(400).json({ message: "Add the tenant's name, email and the rent due date" });
      }
      room.status = "taken";
      room.tenant = tenant;
      room.rentDueDate = rentDueDate;
    } else {
      room.status = "vacant";
      room.tenant = undefined;
      room.rentDueDate = undefined;
    }

    await room.save();
    res.json({ message: `Room marked as ${status}` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;