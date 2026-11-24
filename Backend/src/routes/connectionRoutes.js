
const express = require("express");
const router = express.Router();

const {
  sendConnectionRequest,
  getPendingRequests,
  acceptConnectionRequest,
  rejectConnectionRequest,
  getMyNetwork,
  getSentRequests,
} = require("../controllers/connectionController");

const authMiddleware = require(
  "../middleware/authMiddleware"
);

// All connection routes require login
router.use(authMiddleware);

// =====================================
// MY NETWORK
// =====================================

// GET /api/connections/my-network
router.get("/my-network", getMyNetwork);

// GET /api/connections/sent
router.get("/sent", getSentRequests);

// GET /api/connections/requests
router.get("/requests", getPendingRequests);

// =====================================
// ACCEPT / REJECT
// =====================================

// PATCH /api/connections/:connectionId/accept
router.patch(
  "/:connectionId/accept",
  acceptConnectionRequest
);

// PATCH /api/connections/:connectionId/reject
router.patch(
  "/:connectionId/reject",
  rejectConnectionRequest
);

// =====================================
// SEND CONNECTION REQUEST
// =====================================

// POST /api/connections/:alumniId
router.post(
  "/:alumniId",
  sendConnectionRequest
);

module.exports = router;
