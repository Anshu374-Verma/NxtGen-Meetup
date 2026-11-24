
const express = require("express");

const router = express.Router();

const {
  registerUser,
  loginUser,
} = require("../controllers/authController");

const authMiddleware = require(
  "../middleware/authMiddleware"
);

const protect =
  authMiddleware.protect || authMiddleware;

// =====================================
// PASSWORD RECOVERY ROUTES
// =====================================

const passwordRecoveryRoutes = require(
  "./passwordRecoveryRoutes"
);

// =====================================
// REGISTER
// =====================================

router.post("/register", registerUser);

// =====================================
// LOGIN
// =====================================

router.post("/login", loginUser);

// =====================================
// FORGOT PASSWORD & RESET PASSWORD
// =====================================

router.use(passwordRecoveryRoutes);

// =====================================
// PROTECTED ROUTE
// =====================================

router.get("/me", protect, (req, res) => {
  res.status(200).json({
    success: true,

    message:
      "Protected route accessed successfully",

    user: req.user,
  });
});

module.exports = router;
