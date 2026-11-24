
const mongoose = require("mongoose");
const Event = require("../models/Event");
const User = require("../models/User");

const CATEGORIES = [
  "Workshop",
  "Seminar",
  "Hackathon",
  "Networking",
  "Alumni Meetup",
  "Cultural",
  "Sports",
  "Placement",
  "Other",
];

const EVENT_TYPES = ["Online", "Offline", "Hybrid"];

const getUserId = (req) =>
  req.user?._id || req.user?.id || req.user?.userId;

const isValidId = (id) =>
  mongoose.Types.ObjectId.isValid(id);

const normalizeText = (value) =>
  typeof value === "string" ? value.trim() : "";

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const isValidHttpUrl = (value) => {
  if (!value) return true;

  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
};

const populateEvent = (query) =>
  query.populate(
    "organizer",
    "name email college profileImage"
  );

const formatEvent = (event, userId) => {
  const item = event.toObject
    ? event.toObject()
    : event;

  const attendees = item.attendees || [];

  return {
    ...item,
    attendeeCount: attendees.length,
    isJoined: attendees.some(
      (id) => String(id) === String(userId)
    ),
    isOwner:
      String(item.organizer?._id || item.organizer) ===
      String(userId),
  };
};

const validateEvent = (body, existing = null) => {
  const title = normalizeText(
    body.title !== undefined
      ? body.title
      : existing?.title
  );

  const description = normalizeText(
    body.description !== undefined
      ? body.description
      : existing?.description
  );

  const category =
    body.category !== undefined
      ? body.category
      : existing?.category || "Other";

  const eventType =
    body.eventType !== undefined
      ? body.eventType
      : existing?.eventType || "Offline";

  const dateValue =
    body.date !== undefined
      ? body.date
      : existing?.date;

  const endDateValue =
    body.endDate !== undefined
      ? body.endDate
      : existing?.endDate;

  const venue = normalizeText(
    body.venue !== undefined
      ? body.venue
      : existing?.venue
  );

  const meetingLink = normalizeText(
    body.meetingLink !== undefined
      ? body.meetingLink
      : existing?.meetingLink
  );

  const imageUrl = normalizeText(
    body.imageUrl !== undefined
      ? body.imageUrl
      : existing?.imageUrl
  );

  const capacityValue =
    body.capacity !== undefined
      ? body.capacity
      : existing?.capacity;

  if (!title || title.length > 150) {
    return {
      error: "Title must contain 1–150 characters.",
    };
  }

  if (!description || description.length > 5000) {
    return {
      error:
        "Description must contain 1–5000 characters.",
    };
  }

  if (!CATEGORIES.includes(category)) {
    return { error: "Invalid event category." };
  }

  if (!EVENT_TYPES.includes(eventType)) {
    return { error: "Invalid event type." };
  }

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return { error: "A valid event date is required." };
  }

  let endDate = null;

  if (endDateValue) {
    endDate = new Date(endDateValue);

    if (Number.isNaN(endDate.getTime())) {
      return { error: "Invalid end date." };
    }

    if (endDate < date) {
      return {
        error: "End date cannot be before start date.",
      };
    }
  }

  if (eventType === "Offline" && !venue) {
    return {
      error: "Venue is required for offline events.",
    };
  }

  if (eventType === "Online" && !meetingLink) {
    return {
      error:
        "Meeting link is required for online events.",
    };
  }

  if (
    !isValidHttpUrl(meetingLink) ||
    !isValidHttpUrl(imageUrl)
  ) {
    return {
      error: "Please provide valid HTTPS or HTTP URLs.",
    };
  }

  let capacity = null;

  if (
    capacityValue !== null &&
    capacityValue !== undefined &&
    capacityValue !== ""
  ) {
    capacity = Number(capacityValue);

    if (
      !Number.isSafeInteger(capacity) ||
      capacity < 1
    ) {
      return {
        error:
          "Capacity must be a positive whole number.",
      };
    }
  }

  return {
    value: {
      title,
      description,
      category,
      eventType,
      date,
      endDate,
      venue,
      meetingLink,
      imageUrl,
      capacity,
    },
  };
};

/* ==========================================
   GET ALL EVENTS
========================================== */

exports.getEvents = async (req, res) => {
  try {
    const userId = getUserId(req);

    const {
      search = "",
      category = "",
      eventType = "",
      college = "",
      status = "upcoming",
      sort = "soonest",
    } = req.query;

    const filter = {};

    if (search.trim()) {
      const safeSearch = escapeRegex(search.trim());

      filter.$or = [
        { title: { $regex: safeSearch, $options: "i" } },
        {
          description: {
            $regex: safeSearch,
            $options: "i",
          },
        },
        {
          venue: { $regex: safeSearch, $options: "i" },
        },
      ];
    }

    if (category && CATEGORIES.includes(category)) {
      filter.category = category;
    }

    if (
      eventType &&
      EVENT_TYPES.includes(eventType)
    ) {
      filter.eventType = eventType;
    }

    if (college.trim()) {
      filter.college = {
        $regex: `^${escapeRegex(college.trim())}$`,
        $options: "i",
      };
    }

    const now = new Date();

    if (status === "upcoming") {
      filter.date = { $gte: now };
    } else if (status === "past") {
      filter.date = { $lt: now };
    }

    const sortOption =
      sort === "latest"
        ? { createdAt: -1 }
        : sort === "oldest"
        ? { date: -1 }
        : { date: 1 };

    const events = await populateEvent(
      Event.find(filter).sort(sortOption).limit(100)
    );

    res.json({
      success: true,
      events: events.map((event) =>
        formatEvent(event, userId)
      ),
    });
  } catch (error) {
    console.error("getEvents:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load events.",
    });
  }
};

/* ==========================================
   MY CREATED EVENTS
========================================== */

exports.getMyEvents = async (req, res) => {
  try {
    const userId = getUserId(req);

    const events = await populateEvent(
      Event.find({ organizer: userId }).sort({
        createdAt: -1,
      })
    );

    res.json({
      success: true,
      events: events.map((event) =>
        formatEvent(event, userId)
      ),
    });
  } catch (error) {
    console.error("getMyEvents:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load your events.",
    });
  }
};

/* ==========================================
   JOINED EVENTS
========================================== */

exports.getJoinedEvents = async (req, res) => {
  try {
    const userId = getUserId(req);

    const events = await populateEvent(
      Event.find({ attendees: userId }).sort({
        date: 1,
      })
    );

    res.json({
      success: true,
      events: events.map((event) =>
        formatEvent(event, userId)
      ),
    });
  } catch (error) {
    console.error("getJoinedEvents:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load joined events.",
    });
  }
};

/* ==========================================
   SINGLE EVENT
========================================== */

exports.getEventById = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID.",
      });
    }

    const event = await populateEvent(
      Event.findById(req.params.id)
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    res.json({
      success: true,
      event: formatEvent(event, getUserId(req)),
    });
  } catch (error) {
    console.error("getEventById:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load event.",
    });
  }
};

/* ==========================================
   CREATE EVENT
========================================== */

exports.createEvent = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
    }

    const validation = validateEvent(req.body);

    if (validation.error) {
      return res.status(400).json({
        success: false,
        message: validation.error,
      });
    }

    if (validation.value.date < new Date()) {
      return res.status(400).json({
        success: false,
        message: "Event date must be in the future.",
      });
    }

    const user = await User.findById(userId).select(
      "college"
    );

    const event = await Event.create({
      ...validation.value,
      college: normalizeText(user?.college),
      organizer: userId,
      attendees: [],
    });

    await event.populate(
      "organizer",
      "name email college profileImage"
    );

    res.status(201).json({
      success: true,
      message: "Event created successfully.",
      event: formatEvent(event, userId),
    });
  } catch (error) {
    console.error("createEvent:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create event.",
    });
  }
};

/* ==========================================
   UPDATE EVENT
========================================== */

exports.updateEvent = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID.",
      });
    }

    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    if (String(event.organizer) !== String(userId)) {
      return res.status(403).json({
        success: false,
        message: "You can edit only your events.",
      });
    }

    const validation = validateEvent(req.body, event);

    if (validation.error) {
      return res.status(400).json({
        success: false,
        message: validation.error,
      });
    }

    if (
      validation.value.capacity !== null &&
      validation.value.capacity < event.attendees.length
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Capacity cannot be less than current attendees.",
      });
    }

    Object.assign(event, validation.value);

    await event.save();

    await event.populate(
      "organizer",
      "name email college profileImage"
    );

    res.json({
      success: true,
      message: "Event updated successfully.",
      event: formatEvent(event, userId),
    });
  } catch (error) {
    console.error("updateEvent:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update event.",
    });
  }
};

/* ==========================================
   DELETE EVENT
========================================== */

exports.deleteEvent = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID.",
      });
    }

    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    if (String(event.organizer) !== String(userId)) {
      return res.status(403).json({
        success: false,
        message: "You can delete only your events.",
      });
    }

    await event.deleteOne();

    res.json({
      success: true,
      message: "Event deleted successfully.",
    });
  } catch (error) {
    console.error("deleteEvent:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete event.",
    });
  }
};

/* ==========================================
   JOIN EVENT
========================================== */

exports.joinEvent = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID.",
      });
    }

    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    if (event.date < new Date()) {
      return res.status(400).json({
        success: false,
        message: "This event has already started.",
      });
    }

    const alreadyJoined = event.attendees.some(
      (id) => String(id) === String(userId)
    );

    if (alreadyJoined) {
      return res.json({
        success: true,
        message: "You have already joined this event.",
        event: formatEvent(event, userId),
      });
    }

    // Atomic update prevents duplicate joins and
    // capacity overbooking during concurrent requests.
    const filter = {
      _id: event._id,
      attendees: { $ne: userId },
      date: { $gt: new Date() },
    };

    if (event.capacity !== null) {
      filter.$expr = {
        $lt: [
          { $size: "$attendees" },
          "$capacity",
        ],
      };
    }

    const updated = await Event.findOneAndUpdate(
      filter,
      { $addToSet: { attendees: userId } },
      { new: true }
    );

    if (!updated) {
      return res.status(409).json({
        success: false,
        message:
          "Unable to join. Event may be full or already joined.",
      });
    }

    await updated.populate(
      "organizer",
      "name email college profileImage"
    );

    res.json({
      success: true,
      message: "Joined event successfully.",
      event: formatEvent(updated, userId),
    });
  } catch (error) {
    console.error("joinEvent:", error);

    res.status(500).json({
      success: false,
      message: "Unable to join event.",
    });
  }
};

/* ==========================================
   LEAVE EVENT
========================================== */

exports.leaveEvent = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID.",
      });
    }

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { $pull: { attendees: userId } },
      { new: true }
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    await event.populate(
      "organizer",
      "name email college profileImage"
    );

    res.json({
      success: true,
      message: "Left event successfully.",
      event: formatEvent(event, userId),
    });
  } catch (error) {
    console.error("leaveEvent:", error);

    res.status(500).json({
      success: false,
      message: "Unable to leave event.",
    });
  }
};
