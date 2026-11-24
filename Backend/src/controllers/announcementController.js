
const mongoose = require("mongoose");

const Announcement = require("../models/Announcement");
const User = require("../models/User");

const CATEGORIES = [
  "General",
  "Academic",
  "Placement",
  "Event",
  "Exam",
  "Scholarship",
  "Important",
  "Other",
];

const AUTHOR_FIELDS =
  "name email college profileImage role";

function getUserId(req) {
  return (
    req.user?._id ||
    req.user?.id ||
    req.user?.userId ||
    null
  );
}

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function formatAnnouncement(item, userId) {
  const data =
    typeof item.toObject === "function"
      ? item.toObject()
      : item;

  return {
    ...data,
    isOwner:
      String(data.author?._id || data.author) ===
      String(userId),
  };
}

function validateAnnouncement(body) {
  const title = String(body.title || "").trim();
  const description = String(
    body.description || ""
  ).trim();
  const category = body.category || "General";
  const imageUrl = String(
    body.imageUrl || ""
  ).trim();

  if (!title) {
    return "Announcement title is required.";
  }

  if (title.length > 150) {
    return "Title cannot exceed 150 characters.";
  }

  if (!description) {
    return "Description is required.";
  }

  if (description.length > 5000) {
    return "Description cannot exceed 5000 characters.";
  }

  if (!CATEGORIES.includes(category)) {
    return "Invalid announcement category.";
  }

  if (imageUrl) {
    try {
      const url = new URL(imageUrl);

      if (
        !["http:", "https:"].includes(url.protocol)
      ) {
        return "Enter a valid image URL.";
      }
    } catch {
      return "Enter a valid image URL.";
    }
  }

  return null;
}

// GET ALL ANNOUNCEMENTS
const getAnnouncements = async (req, res) => {
  try {
    const {
      search = "",
      category = "All",
      sort = "latest",
    } = req.query;

    const filter = {};

    if (
      category !== "All" &&
      CATEGORIES.includes(category)
    ) {
      filter.category = category;
    }

    if (String(search).trim()) {
      const safeSearch = String(search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        {
          title: {
            $regex: safeSearch,
            $options: "i",
          },
        },
        {
          description: {
            $regex: safeSearch,
            $options: "i",
          },
        },
        {
          college: {
            $regex: safeSearch,
            $options: "i",
          },
        },
      ];
    }

    const sortOptions =
      sort === "oldest"
        ? { createdAt: 1 }
        : { isPinned: -1, createdAt: -1 };

    const announcements = await Announcement.find(
      filter
    )
      .populate("author", AUTHOR_FIELDS)
      .sort(sortOptions)
      .limit(100)
      .lean();

    res.status(200).json({
      success: true,
      announcements: announcements.map((item) =>
        formatAnnouncement(item, getUserId(req))
      ),
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to load announcements.",
    });
  }
};

// GET MY ANNOUNCEMENTS
const getMyAnnouncements = async (req, res) => {
  try {
    const userId = getUserId(req);

    const announcements = await Announcement.find({
      author: userId,
    })
      .populate("author", AUTHOR_FIELDS)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    res.status(200).json({
      success: true,
      announcements: announcements.map((item) =>
        formatAnnouncement(item, userId)
      ),
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message:
        "Failed to load your announcements.",
    });
  }
};

// GET SINGLE ANNOUNCEMENT
const getAnnouncementById = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid announcement ID.",
      });
    }

    const announcement = await Announcement.findById(
      req.params.id
    )
      .populate("author", AUTHOR_FIELDS)
      .lean();

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: "Announcement not found.",
      });
    }

    res.status(200).json({
      success: true,
      announcement: formatAnnouncement(
        announcement,
        getUserId(req)
      ),
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to load announcement.",
    });
  }
};

// CREATE ANNOUNCEMENT
const createAnnouncement = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
    }

    const validationError =
      validateAnnouncement(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const user = await User.findById(
      userId
    ).select("college");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const announcement =
      await Announcement.create({
        title: String(req.body.title).trim(),
        description: String(
          req.body.description
        ).trim(),
        category:
          req.body.category || "General",
        imageUrl: String(
          req.body.imageUrl || ""
        ).trim(),
        author: userId,
        college: user.college || "",
      });

    await announcement.populate(
      "author",
      AUTHOR_FIELDS
    );

    res.status(201).json({
      success: true,
      message:
        "Announcement created successfully.",
      announcement: formatAnnouncement(
        announcement,
        userId
      ),
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to create announcement.",
    });
  }
};

// UPDATE ANNOUNCEMENT
const updateAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = getUserId(req);

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid announcement ID.",
      });
    }

    const announcement =
      await Announcement.findById(id);

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: "Announcement not found.",
      });
    }

    if (
      String(announcement.author) !==
      String(userId)
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You can only edit your own announcements.",
      });
    }

    const updatedBody = {
      title:
        req.body.title !== undefined
          ? req.body.title
          : announcement.title,

      description:
        req.body.description !== undefined
          ? req.body.description
          : announcement.description,

      category:
        req.body.category !== undefined
          ? req.body.category
          : announcement.category,

      imageUrl:
        req.body.imageUrl !== undefined
          ? req.body.imageUrl
          : announcement.imageUrl,
    };

    const validationError =
      validateAnnouncement(updatedBody);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    announcement.title = String(
      updatedBody.title
    ).trim();

    announcement.description = String(
      updatedBody.description
    ).trim();

    announcement.category =
      updatedBody.category;

    announcement.imageUrl = String(
      updatedBody.imageUrl || ""
    ).trim();

    await announcement.save();

    await announcement.populate(
      "author",
      AUTHOR_FIELDS
    );

    res.status(200).json({
      success: true,
      message:
        "Announcement updated successfully.",
      announcement: formatAnnouncement(
        announcement,
        userId
      ),
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to update announcement.",
    });
  }
};

// DELETE ANNOUNCEMENT
const deleteAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = getUserId(req);

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid announcement ID.",
      });
    }

    const announcement =
      await Announcement.findById(id);

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: "Announcement not found.",
      });
    }

    if (
      String(announcement.author) !==
      String(userId)
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You can only delete your own announcements.",
      });
    }

    await announcement.deleteOne();

    res.status(200).json({
      success: true,
      message:
        "Announcement deleted successfully.",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to delete announcement.",
    });
  }
};

module.exports = {
  getAnnouncements,
  getMyAnnouncements,
  getAnnouncementById,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
};
