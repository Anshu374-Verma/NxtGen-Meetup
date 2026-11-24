
const express = require("express");
const router = express.Router();

const {
  getAlumni,
  getAlumniById,
} = require("../controllers/alumniController");

const authMiddleware = require("../middleware/authMiddleware");

router.use(authMiddleware);

router.get("/", getAlumni);
router.get("/:id", getAlumniById);

module.exports = router;
