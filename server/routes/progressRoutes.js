const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  markHabitCompleted,
  getProgress,
  getStats,
} = require("../controllers/progressController");

router.post("/", protect, markHabitCompleted);
router.get("/", protect, getProgress);
router.get("/stats", protect, getStats);

module.exports = router;