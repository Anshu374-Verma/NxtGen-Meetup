
const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");

const {
  getBuzzes,
  getMyBuzzes,
  getCampusBuzzes,
  getBuzzById,
  createBuzz,
  updateBuzz,
  deleteBuzz,
  toggleLike,
  addComment,
  deleteComment,
} = require("../controllers/buzzController");

// Explore all campus buzzes
router.get("/", auth, getBuzzes);

// Logged-in user's posts
router.get("/mine", auth, getMyBuzzes);

// Posts from user's college
router.get("/campus", auth, getCampusBuzzes);

// Get one post
router.get("/:id", auth, getBuzzById);

// Create post
router.post("/", auth, createBuzz);

// Update own post
router.put("/:id", auth, updateBuzz);

// Delete own post
router.delete("/:id", auth, deleteBuzz);

// Like / unlike
router.post("/:id/like", auth, toggleLike);

// Add comment
router.post("/:id/comments", auth, addComment);

// Delete comment
router.delete(
  "/:id/comments/:commentId",
  auth,
  deleteComment
);

module.exports = router;
