const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");

const {
  getJobs,
  createJob,
  getMyJobs,
  closeJob,
  applyJob,
  getApplications,
  updateApplicationStatus,
} = require("../controllers/jobController");

router.use(auth);

router.get("/", getJobs);
router.get("/mine", getMyJobs);
router.post("/", createJob);

router.patch(
  "/applications/:applicationId/status",
  updateApplicationStatus
);

router.post("/:id/apply", applyJob);
router.get("/:id/applications", getApplications);
router.patch("/:id/close", closeJob);

module.exports = router;