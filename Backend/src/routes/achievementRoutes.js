
const express = require("express");
const router = express.Router();

const {
  getAchievements,
  getMyAchievements,
  getAchievementById,
  createAchievement,
  updateAchievement,
  deleteAchievement,
} = require("../controllers/achievementController");

const auth = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// ============================================
// GET ALL ACHIEVEMENTS
// ============================================
router.get("/", auth, getAchievements);

// ============================================
// GET LOGGED-IN USER'S ACHIEVEMENTS
// ============================================
router.get("/mine", auth, getMyAchievements);

// ============================================
// UPLOAD CERTIFICATE (IMAGE / PDF)
// ============================================
router.post("/upload-certificate", auth, (req, res) => {
  upload.single("certificate")(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message || "Certificate upload failed.",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a certificate file.",
      });
    }

    const certificateUrl =
      `${req.protocol}://${req.get("host")}` +
      `/uploads/certificates/${req.file.filename}`;

    return res.status(201).json({
      success: true,
      message: "Certificate uploaded successfully.",
      certificateUrl,
    });
  });
});

// ============================================
// GET SINGLE ACHIEVEMENT
// ============================================
router.get("/:id", auth, getAchievementById);

// ============================================
// CREATE ACHIEVEMENT
// ============================================
router.post("/", auth, createAchievement);

// ============================================
// UPDATE OWN ACHIEVEMENT
// ============================================
router.put("/:id", auth, updateAchievement);

// ============================================
// DELETE OWN ACHIEVEMENT
// ============================================
router.delete("/:id", auth, deleteAchievement);

module.exports = router;
