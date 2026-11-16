const mongoose = require("mongoose");

const houseSchema = new mongoose.Schema(
  {
    agent: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    address: { type: String, required: true },
    school: { type: String, required: true },
    distanceKm: { type: Number },
    lat: { type: Number },
    lng: { type: Number },
    facilities: [String],
    images: [String],
    video: { type: String },

    // One fee amount, plus what it covers
    fee: { type: Number, default: 0 },
    feeCovers: [String],

    // Private: only the admin sees these
    landlord: {
      name: String,
      email: String,
      phone: String,
    },
    ownershipDocument: { type: String },
    landlordConfirmed: { type: Boolean, default: false },
    landlordToken: { type: String, select: false },

    adminReview: {
      checklist: {
        documentMatches: Boolean,
        addressMatches: Boolean,
        picturesReal: Boolean,
        feesComplete: Boolean,
      },
      note: String,
      reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      reviewedAt: Date,
    },

    status: {
      type: String,
      enum: ["waiting_landlord", "under_review", "approved", "rejected"],
      default: "waiting_landlord",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("House", houseSchema);