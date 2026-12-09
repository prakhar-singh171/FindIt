
const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },

    category: {
      type: String,
      required: true,
      enum: [
        "Electronics",
        "Documents",
        "Accessories",
        "Clothing",
        "Bags",
        "Keys",
        "Others",
      ],
    },

    type: {
      type: String,
      required: true,
      enum: ["lost", "found"],
    },

    image: {
      type: String,
      default: "",
    },

    location: {
      type: String,
      required: true,
      trim: true,
    },

    date: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["active", "claimed", "resolved"],
      default: "active",
    },

    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

itemSchema.index({ type: 1, status: 1, category: 1 });
itemSchema.index({ title: "text", description: "text" });

module.exports = mongoose.model("Item", itemSchema);
