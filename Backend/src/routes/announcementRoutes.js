
const express = require("express");

const {
  getAnnouncements,
  getMyAnnouncements,
  getAnnouncementById,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} = require("../controllers/announcementController");

// Existing authentication middleware
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Protect all announcement routes
router.use(authMiddleware);

// GET - All announcements
router.get("/", getAnnouncements);

// GET - My announcements
router.get("/mine", getMyAnnouncements);

// GET - Single announcement
router.get("/:id", getAnnouncementById);

// POST - Create announcement
router.post("/", createAnnouncement);

// PUT - Update announcement
router.put("/:id", updateAnnouncement);

// DELETE - Delete announcement
router.delete("/:id", deleteAnnouncement);

module.exports = router;
