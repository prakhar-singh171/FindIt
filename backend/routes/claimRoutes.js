
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  createClaim,
  getMyClaims,
  getReceivedClaims,
  reviewClaim,
} = require("../controllers/claimController");

// All claim routes require authentication
router.use(protect);

router.post("/:itemId", createClaim);

router.get("/my", getMyClaims);

router.get("/received", getReceivedClaims);

router.put("/:claimId", reviewClaim);

module.exports = router;