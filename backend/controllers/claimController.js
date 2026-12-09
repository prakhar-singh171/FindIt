
const mongoose = require("mongoose");

const Claim = require("../models/Claim");
const Item = require("../models/Item");
const Notification = require("../models/Notification");

// @route POST /api/claims/:itemId
// @desc Submit a claim for a found item
// @access Private
const createClaim = async (req, res) => {
  try {
    const { message, proofDetails } = req.body;
    const { itemId } = req.params;

    // Validate item ID
    if (!mongoose.isValidObjectId(itemId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid item ID",
      });
    }

    // Validate input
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

    // Only found items can be claimed
    if (item.type !== "found") {
      return res.status(400).json({
        success: false,
        message: "You can only claim found items",
      });
    }

    // Check item availability
    if (item.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "This item is no longer available for claims",
      });
    }

    // Prevent owner from claiming their own item
    if (item.postedBy.toString() === req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot claim your own item",
      });
    }

    // Prevent duplicate claims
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

    // Create claim
    const claim = await Claim.create({
      item: itemId,
      claimedBy: req.user._id,
      message: message.trim(),
      proofDetails: proofDetails.trim(),
    });

    // Notify item owner
    await Notification.create({
      recipient: item.postedBy,
      sender: req.user._id,
      item: item._id,
      claim: claim._id,
      type: "claim_received",
      message: `${req.user.name} submitted a claim for your found item: ${item.title}`,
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
// @desc Get claims submitted by logged-in user
// @access Private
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
// @desc Get claims received on user's found items
// @access Private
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
// @desc Approve or reject a claim
// @access Private
const reviewClaim = async (req, res) => {
  try {
    const { status } = req.body;
    const { claimId } = req.params;

    // Validate claim ID
    if (!mongoose.isValidObjectId(claimId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid claim ID",
      });
    }

    // Validate requested status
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

    // Only item owner can review claims
    if (item.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to review this claim",
      });
    }

    // Prevent reviewing an already processed claim
    if (claim.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This claim has already been reviewed",
      });
    }

    if (status === "approved") {
      // Atomically check that item is still active before claiming it
      const updatedItem = await Item.findOneAndUpdate(
        {
          _id: item._id,
          status: "active",
        },
        {
          $set: { status: "claimed" },
        },
        {
          new: true,
          runValidators: true,
        }
      );

      if (!updatedItem) {
        return res.status(409).json({
          success: false,
          message: "This item has already been claimed or resolved",
        });
      }

      claim.status = "approved";
      await claim.save();

      // Find other pending claims for this item
      const otherPendingClaims = await Claim.find({
        item: item._id,
        _id: { $ne: claim._id },
        status: "pending",
      });

      // Reject other pending claims
      if (otherPendingClaims.length > 0) {
        await Claim.updateMany(
          {
            _id: {
              $in: otherPendingClaims.map((c) => c._id),
            },
          },
          {
            $set: { status: "rejected" },
          }
        );

        // Notify users whose claims were rejected
        await Notification.insertMany(
          otherPendingClaims.map((otherClaim) => ({
            recipient: otherClaim.claimedBy,
            sender: req.user._id,
            item: item._id,
            claim: otherClaim._id,
            type: "claim_rejected",
            message: `Your claim for "${item.title}" was rejected because another claim was approved.`,
          }))
        );
      }
    } else {
      // Reject the selected claim
      claim.status = "rejected";
      await claim.save();
    }

    // Notify the claimant about the decision
    await Notification.create({
      recipient: claim.claimedBy,
      sender: req.user._id,
      item: item._id,
      claim: claim._id,
      type: status === "approved" ? "claim_approved" : "claim_rejected",
      message:
        status === "approved"
          ? `Your claim for "${item.title}" has been approved.`
          : `Your claim for "${item.title}" has been rejected.`,
    });

    // Return updated claim details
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
