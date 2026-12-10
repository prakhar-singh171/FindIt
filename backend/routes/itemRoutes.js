
const express = require("express");
const router = express.Router();

const {
  createItem,
  getItems,
  getItemById,
  getMyItems,
  updateItem,
  deleteItem,
} = require("../controllers/itemController");

const { protect } = require("../middleware/authMiddleware");
const upload = require("../config/multer");

// Public routes
router.get("/", getItems);

// Protected routes
router.get("/my", protect, getMyItems);

router.post(
  "/",
  upload.single("image"),
  protect,
  createItem
);


router.put(
  "/:id",
  protect,
  upload.single("image"),
  updateItem
);

router.delete("/:id", protect, deleteItem);

// Single item
router.get("/:id", getItemById);

module.exports = router;