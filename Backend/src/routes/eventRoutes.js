
const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");

const {
  getEvents,
  getMyEvents,
  getJoinedEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  joinEvent,
  leaveEvent,
} = require("../controllers/eventController");

router.use(auth);

// Listing
router.get("/", getEvents);
router.get("/mine", getMyEvents);
router.get("/joined", getJoinedEvents);

// Create
router.post("/", createEvent);

// Individual event
router.get("/:id", getEventById);
router.put("/:id", updateEvent);
router.delete("/:id", deleteEvent);

// RSVP
router.post("/:id/join", joinEvent);
router.post("/:id/leave", leaveEvent);

module.exports = router;
