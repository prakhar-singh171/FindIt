
const mongoose = require("mongoose");
const Claim = require("../models/Claim");
const Item = require("../models/Item");

// @route POST /api/claims/:itemId
// Submit a claim for a found item
const createClaim = async (req, res) => {
  try {
    const { message, proofDetails } = req.body;
    const { itemId } = req.params;

    if (!mongoose.isValidObjectId(itemId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid item ID",
      });
    }

    if (!message?.trim() || !proofDetails?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message and proof details are required",
      });
    }

    const item = await Item.findById(itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found",
      });
    }

    if (item.type !== "found") {
      return res.status(400).json({
        success: false,
        message: "You can only claim found items",
      });
    }

    if (item.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "This item is no longer available for claims",
      });
    }

    if (item.postedBy.toString() === req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot claim your own item",
      });
    }

    const existingClaim = await Claim.findOne({
      item: itemId,
      claimedBy: req.user._id,
    });

    if (existingClaim) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted a claim for this item",
      });
    }

    const claim = await Claim.create({
      item: itemId,
      claimedBy: req.user._id,
      message: message.trim(),
      proofDetails: proofDetails.trim(),
    });

    const populatedClaim = await Claim.findById(claim._id)
      .populate("item")
      .populate("claimedBy", "name email profileImage");

    return res.status(201).json({
      success: true,
      message: "Claim submitted successfully",
      claim: populatedClaim,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already submitted a claim for this item",
      });
    }

    console.error("Create claim error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit claim",
    });
  }
};

// @route GET /api/claims/my
// Get claims submitted by the logged-in user
const getMyClaims = async (req, res) => {
  try {
    const claims = await Claim.find({
      claimedBy: req.user._id,
    })
      .populate("item")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: claims.length,
      claims,
    });
  } catch (error) {
    console.error("Get my claims error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your claims",
    });
  }
};

// @route GET /api/claims/received
// Get claims on found items posted by the logged-in user
const getReceivedClaims = async (req, res) => {
  try {
    const myItems = await Item.find({
      postedBy: req.user._id,
      type: "found",
    }).select("_id");

    const itemIds = myItems.map((item) => item._id);

    const claims = await Claim.find({
      item: { $in: itemIds },
    })
      .populate("item")
      .populate("claimedBy", "name email profileImage")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: claims.length,
      claims,
    });
  } catch (error) {
    console.error("Get received claims error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch received claims",
    });
  }
};

// @route PUT /api/claims/:claimId
// Approve or reject a claim
const reviewClaim = async (req, res) => {
  try {
    const { status } = req.body;
    const { claimId } = req.params;

    if (!mongoose.isValidObjectId(claimId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid claim ID",
      });
    }

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be approved or rejected",
      });
    }

    const claim = await Claim.findById(claimId);

    if (!claim) {
      return res.status(404).json({
        success: false,
        message: "Claim not found",
      });
    }

    const item = await Item.findById(claim.item);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Associated item not found",
      });
    }

    if (item.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to review this claim",
      });
    }

    if (claim.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This claim has already been reviewed",
      });
    }

    if (status === "approved") {
      // Prevent approving another claim for an already claimed item.
      const updatedItem = await Item.findOneAndUpdate(
        { _id: item._id, status: "active" },
        { $set: { status: "claimed" } },
        { new: true, runValidators: true }
      );

      if (!updatedItem) {
        return res.status(409).json({
          success: false,
          message: "This item has already been claimed or resolved",
        });
      }

      claim.status = "approved";
      await claim.save();

      // Reject other pending claims for this item.
      await Claim.updateMany(
        {
          item: item._id,
          _id: { $ne: claim._id },
          status: "pending",
        },
        { $set: { status: "rejected" } }
      );
    } else {
      claim.status = "rejected";
      await claim.save();
    }

    const populatedClaim = await Claim.findById(claim._id)
      .populate("item")
      .populate("claimedBy", "name email profileImage");

    return res.status(200).json({
      success: true,
      message: `Claim ${status} successfully`,
      claim: populatedClaim,
    });
  } catch (error) {
    console.error("Review claim error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to review claim",
    });
  }
};

module.exports = {
  createClaim,
  getMyClaims,
  getReceivedClaims,
  reviewClaim,
};