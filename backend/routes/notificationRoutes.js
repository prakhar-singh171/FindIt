const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
} = require("../controllers/notificationController");

router.use(protect);

router.get("/", getMyNotifications);

// Keep this route before /:notificationId/read for clarity.
router.patch("/read-all", markAllAsRead);

router.patch("/:notificationId/read", markAsRead);

module.exports = router;