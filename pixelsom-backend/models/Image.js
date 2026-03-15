const mongoose = require("mongoose");

const imageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    imageUrl: { type: String, required: true, trim: true },
    assetType: { type: String, enum: ["image", "icon", "vector"], default: "image" },
    tags: [{ type: String, trim: true }],
    tier: { type: String, enum: ["free", "premium"], default: "free" },
    price: { type: Number, default: 0, min: 0 },
    downloads: { type: Number, default: 0, min: 0 },
    purchasedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    sourceName: { type: String, required: true, trim: true },
    sourceUrl: { type: String, required: true, trim: true },
    authorName: { type: String, required: true, trim: true },
    licenseType: {
      type: String,
      required: true,
      enum: ["own", "cc0", "cc-by", "royalty-free", "extended-commercial"],
    },
    licenseProofUrl: { type: String, required: true, trim: true },
    requiresAttribution: { type: Boolean, default: false },
    commercialUseAllowed: { type: Boolean, required: true, default: true },
    isApproved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Image", imageSchema);
