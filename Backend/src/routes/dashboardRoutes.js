const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { getDashboard } = require("../controllers/dashboardController");
router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "Dashboard route working"
  });
});

router.get("/", authMiddleware, getDashboard);

module.exports = router;