
const express = require("express");
const router = express.Router();

// Project Controller Functions
const {
  getProjects,
  getMyProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");

// Authentication Middleware
// Your authMiddleware.js directly exports the protect function.
const auth = require("../middleware/authMiddleware");

// ======================================
// GET ALL PROJECTS
// GET /api/projects
// ======================================
router.get("/", auth, getProjects);

// ======================================
// GET LOGGED-IN USER'S PROJECTS
// GET /api/projects/mine
// ======================================
router.get("/mine", auth, getMyProjects);

// ======================================
// GET SINGLE PROJECT
// GET /api/projects/:id
// ======================================
router.get("/:id", auth, getProjectById);

// ======================================
// CREATE NEW PROJECT
// POST /api/projects
// ======================================
router.post("/", auth, createProject);

// ======================================
// UPDATE OWN PROJECT
// PUT /api/projects/:id
// ======================================
router.put("/:id", auth, updateProject);

// ======================================
// DELETE OWN PROJECT
// DELETE /api/projects/:id
// ======================================
router.delete("/:id", auth, deleteProject);

module.exports = router;
