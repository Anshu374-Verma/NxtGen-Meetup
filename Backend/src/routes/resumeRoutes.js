
const express = require("express");

const router = express.Router();

const authModule = require("../middleware/authMiddleware");

const protect =
  typeof authModule === "function"
    ? authModule
    : authModule.protect ||
      authModule.authMiddleware ||
      authModule.authenticate ||
      authModule.verifyToken ||
      authModule.default;

if (typeof protect !== "function") {
  throw new Error(
    "Auth middleware export not found. Check src/middleware/authMiddleware.js"
  );
}

const {
  createResume,
  getMyResumes,
  getResumeById,
  updateResume,
  deleteResume,
  setDefaultResume,
} = require("../controllers/resumeController");

// All resume routes require authentication.
router.use(protect);

// Create a new resume
router.post("/", createResume);

// Get logged-in user's resumes
router.get("/", getMyResumes);

// Get one resume
router.get("/:id", getResumeById);

// Update resume
router.put("/:id", updateResume);

// Delete resume
router.delete("/:id", deleteResume);

// Set default resume
router.patch("/:id/default", setDefaultResume);

module.exports = router;
