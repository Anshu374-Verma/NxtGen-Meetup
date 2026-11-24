const express = require("express");

const router = express.Router();

const {
  getProfile,
  updateProfile,
} = require("../controllers/profileController");

const protect = require("../middleware/authMiddleware");


// =========================
// GET MY PROFILE
// =========================

router.get("/", protect, getProfile);


// =========================
// UPDATE MY PROFILE
// =========================

router.put("/", protect, updateProfile);


module.exports = router;