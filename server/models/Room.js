const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema(
  {
    house: { type: mongoose.Schema.Types.ObjectId, ref: "House", required: true },
    type: {
      type: String,
      enum: ["self-contain", "single room", "shared room", "other"],
      required: true,
    },
    price: { type: Number, required: true },
    peoplePerRoom: { type: Number, default: 1 },
    status: {
      type: String,
      enum: ["vacant", "taken", "not_confirmed"],
      default: "vacant",
    },

    // Private: used only for rent reminders
    tenant: { name: String, email: String, phone: String },
    rentDueDate: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Room", roomSchema);