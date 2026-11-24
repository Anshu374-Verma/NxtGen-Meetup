
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const protect = require("../middleware/authMiddleware");
const User = require("../models/User");

const router = express.Router();

// All utility routes require authentication
router.use(protect);

// =====================================
// DATABASE SCHEMAS
// =====================================

const savedSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: [
        "post",
        "job",
        "project",
        "event",
        "alumni",
        "link",
      ],
      default: "link",
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 500,
    },
    url: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
  },
  { timestamps: true }
);

const preferenceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    theme: {
      type: String,
      enum: ["light", "dark"],
      default: "light",
    },
    jobs: {
      type: Boolean,
      default: true,
    },
    events: {
      type: Boolean,
      default: true,
    },
    announcements: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const ticketSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    category: {
      type: String,
      enum: [
        "Technical Issue",
        "Account",
        "CV Generator",
        "Jobs & Internships",
        "Networking",
        "Other",
      ],
      required: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 120,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 15,
      maxlength: 2000,
    },
    status: {
      type: String,
      enum: [
        "open",
        "in_progress",
        "resolved",
      ],
      default: "open",
    },
    reply: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2000,
    },
  },
  { timestamps: true }
);

// Avoid overwriting models during reload
const SavedItem =
  mongoose.models.SavedItem ||
  mongoose.model("SavedItem", savedSchema);

const UserPreference =
  mongoose.models.UserPreference ||
  mongoose.model("UserPreference", preferenceSchema);

const SupportTicket =
  mongoose.models.SupportTicket ||
  mongoose.model("SupportTicket", ticketSchema);

// =====================================
// HELPERS
// =====================================

const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const validId = (id) =>
  mongoose.isValidObjectId(id);

const text = (value) =>
  typeof value === "string" ? value.trim() : "";

const validUrl = (value) => {
  if (
    /^\/(?!\/)/.test(value) &&
    !value.includes("\\")
  ) {
    return true;
  }

  try {
    const parsed = new URL(value);

    return ["http:", "https:"].includes(
      parsed.protocol
    );
  } catch {
    return false;
  }
};

// =====================================
// SAVED ITEMS
// =====================================

// GET /api/saved-items
router.get(
  "/saved-items",
  wrap(async (req, res) => {
    const items = await SavedItem.find({
      user: req.user.id,
    })
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    res.json({
      success: true,
      items,
    });
  })
);

// POST /api/saved-items
router.post(
  "/saved-items",
  wrap(async (req, res) => {
    const title = text(req.body.title);
    const description = text(req.body.description);
    const url = text(req.body.url);
    const type = text(req.body.type) || "link";

    if (
      !title ||
      title.length > 120 ||
      description.length > 500 ||
      url.length > 500 ||
      !validUrl(url)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Valid title, URL/path and note are required.",
      });
    }

    const allowedTypes = [
      "post",
      "job",
      "project",
      "event",
      "alumni",
      "link",
    ];

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid item category.",
      });
    }

    const count = await SavedItem.countDocuments({
      user: req.user.id,
    });

    if (count >= 200) {
      return res.status(400).json({
        success: false,
        message:
          "Maximum 200 saved items allowed.",
      });
    }

    const item = await SavedItem.create({
      user: req.user.id,
      title,
      description,
      url,
      type,
    });

    res.status(201).json({
      success: true,
      item,
    });
  })
);

// PATCH /api/saved-items/:id
router.patch(
  "/saved-items/:id",
  wrap(async (req, res) => {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid item ID.",
      });
    }

    const item = await SavedItem.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Saved item not found.",
      });
    }

    for (const key of [
      "title",
      "description",
      "url",
      "type",
    ]) {
      if (req.body[key] !== undefined) {
        item[key] = text(req.body[key]);
      }
    }

    if (
      !item.title ||
      !validUrl(item.url) ||
      ![
        "post",
        "job",
        "project",
        "event",
        "alumni",
        "link",
      ].includes(item.type)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid saved item details.",
      });
    }

    await item.save();

    res.json({
      success: true,
      item,
    });
  })
);

// DELETE /api/saved-items/:id
router.delete(
  "/saved-items/:id",
  wrap(async (req, res) => {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid item ID.",
      });
    }

    const deleted =
      await SavedItem.findOneAndDelete({
        _id: req.params.id,
        user: req.user.id,
      });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Saved item not found.",
      });
    }

    res.json({
      success: true,
      message: "Item removed.",
    });
  })
);

// =====================================
// ACCOUNT SETTINGS
// =====================================

// GET /api/settings
router.get(
  "/settings",
  wrap(async (req, res) => {
    const user = await User.findById(
      req.user.id
    )
      .select(
        "name email mobile headline location"
      )
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const preferences =
      await UserPreference.findOne({
        user: req.user.id,
      }).lean();

    res.json({
      success: true,
      user,
      preferences: preferences || {
        theme: "light",
        jobs: true,
        events: true,
        announcements: true,
      },
    });
  })
);

// PUT /api/settings/profile
router.put(
  "/settings/profile",
  wrap(async (req, res) => {
    const name = text(req.body.name);
    const mobile = text(req.body.mobile);
    const headline = text(req.body.headline);
    const location = text(req.body.location);

    if (
      !name ||
      name.length > 80 ||
      mobile.length < 7 ||
      mobile.length > 20 ||
      headline.length > 160 ||
      location.length > 120
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Please enter valid account details.",
      });
    }

    try {
      // FIX: returnDocument replaces deprecated new:true
      const user = await User.findByIdAndUpdate(
        req.user.id,
        {
          name,
          mobile,
          headline,
          location,
        },
        {
          returnDocument: "after",
          runValidators: true,
        }
      ).select(
        "name email mobile headline location"
      );

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found.",
        });
      }

      res.json({
        success: true,
        user,
      });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({
          success: false,
          message:
            "Mobile number already registered.",
        });
      }

      throw error;
    }
  })
);

// PUT /api/settings/preferences
router.put(
  "/settings/preferences",
  wrap(async (req, res) => {
    const {
      theme,
      jobs,
      events,
      announcements,
    } = req.body;

    if (
      !["light", "dark"].includes(theme) ||
      [jobs, events, announcements].some(
        (value) => typeof value !== "boolean"
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid preferences.",
      });
    }

    // FIX: returnDocument replaces deprecated new:true
    const preferences =
      await UserPreference.findOneAndUpdate(
        {
          user: req.user.id,
        },
        {
          $set: {
            theme,
            jobs,
            events,
            announcements,
          },
        },
        {
          upsert: true,
          returnDocument: "after",
          runValidators: true,
          setDefaultsOnInsert: true,
        }
      );

    res.json({
      success: true,
      preferences,
    });
  })
);

// =====================================
// CHANGE PASSWORD
// =====================================

// PUT /api/settings/password
router.put(
  "/settings/password",
  wrap(async (req, res) => {
    const {
      currentPassword,
      newPassword,
    } = req.body;

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      newPassword.length < 8 ||
      Buffer.byteLength(
        newPassword,
        "utf8"
      ) > 72
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Password must be 8–72 bytes.",
      });
    }

    const user = await User.findById(
      req.user.id
    ).select("+password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const valid = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!valid) {
      return res.status(400).json({
        success: false,
        message:
          "Current password is incorrect.",
      });
    }

    const samePassword =
      await bcrypt.compare(
        newPassword,
        user.password
      );

    if (samePassword) {
      return res.status(400).json({
        success: false,
        message:
          "Choose a different password.",
      });
    }

    user.password = await bcrypt.hash(
      newPassword,
      12
    );

    await user.save();

    res.json({
      success: true,
      message: "Password changed.",
    });
  })
);

// =====================================
// HELP & SUPPORT
// =====================================

// GET /api/support/tickets
router.get(
  "/support/tickets",
  wrap(async (req, res) => {
    const tickets = await SupportTicket.find({
      user: req.user.id,
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    res.json({
      success: true,
      tickets,
    });
  })
);

// POST /api/support/tickets
router.post(
  "/support/tickets",
  wrap(async (req, res) => {
    const category = text(req.body.category);
    const subject = text(req.body.subject);
    const message = text(req.body.message);

    const categories = [
      "Technical Issue",
      "Account",
      "CV Generator",
      "Jobs & Internships",
      "Networking",
      "Other",
    ];

    if (
      !categories.includes(category) ||
      subject.length < 5 ||
      subject.length > 120 ||
      message.length < 15 ||
      message.length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide a valid category, subject and message.",
      });
    }

    const openCount =
      await SupportTicket.countDocuments({
        user: req.user.id,
        status: {
          $ne: "resolved",
        },
      });

    if (openCount >= 10) {
      return res.status(429).json({
        success: false,
        message:
          "You already have 10 open requests. Please wait for a response.",
      });
    }

    const ticket = await SupportTicket.create({
      user: req.user.id,
      category,
      subject,
      message,
    });

    res.status(201).json({
      success: true,
      ticket,
    });
  })
);

// =====================================
// ADMIN SUPPORT TICKET UPDATE
// =====================================

// PATCH /api/support/tickets/:id
router.patch(
  "/support/tickets/:id",
  wrap(async (req, res) => {
    const actor = await User.findById(
      req.user.id
    )
      .select("role")
      .lean();

    if (actor?.role !== "admin") {
      return res.status(403).json({
        success: false,
        message:
          "Admin access required.",
      });
    }

    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket ID.",
      });
    }

    const status = text(req.body.status);
    const reply = text(req.body.reply);

    if (
      ![
        "open",
        "in_progress",
        "resolved",
      ].includes(status) ||
      reply.length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid status or reply.",
      });
    }

    // FIX: returnDocument replaces deprecated new:true
    const ticket =
      await SupportTicket.findByIdAndUpdate(
        req.params.id,
        {
          status,
          reply,
        },
        {
          returnDocument: "after",
          runValidators: true,
        }
      );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: "Ticket not found.",
      });
    }

    res.json({
      success: true,
      ticket,
    });
  })
);

// =====================================
// UTILITY API ERROR HANDLER
// =====================================

router.use((error, req, res, next) => {
  console.error(
    "Utility API error:",
    error.message
  );

  if (res.headersSent) {
    return next(error);
  }

  res.status(500).json({
    success: false,
    message:
      "Server error. Please try again.",
  });
});

module.exports = router;
