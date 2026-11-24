
const mongoose = require("mongoose");
const Buzz = require("../models/Buzz");
const User = require("../models/User");

const CATEGORIES = [
  "General",
  "Campus Life",
  "Academics",
  "Events",
  "Clubs",
  "Placements",
  "Other",
];

const populateBuzz = [
  {
    path: "author",
    select: "name email role college",
  },
  {
    path: "comments.user",
    select: "name role",
  },
];

function validId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function getUserId(req) {
  return String(
    req.user?._id ||
    req.user?.id ||
    req.user?.userId ||
    ""
  );
}

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

function validUrl(value) {
  if (!value) return true;

  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
}

function getCollegeName(value) {
  if (typeof value === "string") return value.trim();

  if (value && typeof value === "object") {
    return clean(value.name || value.collegeName);
  }

  return "";
}

async function getCurrentCollege(userId) {
  const user = await User.findById(userId)
    .select("college")
    .lean();

  return getCollegeName(user?.college);
}

// GET /api/buzz
exports.getBuzzes = async (req, res) => {
  try {
    const filter = {};
    const search = clean(req.query.search);
    const category = clean(req.query.category);
    const college = clean(req.query.college);
    const sort = clean(req.query.sort);

    if (category) {
      if (!CATEGORIES.includes(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category.",
        });
      }

      filter.category = category;
    }

    if (college) {
      filter.college = college;
    }

    if (search) {
      filter.$text = { $search: search };
    }

    let buzzes = await Buzz.find(filter)
      .populate(populateBuzz)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    if (sort === "trending") {
      buzzes.sort((a, b) => {
        const aScore =
          (a.likes?.length || 0) * 2 +
          (a.comments?.length || 0) * 3;

        const bScore =
          (b.likes?.length || 0) * 2 +
          (b.comments?.length || 0) * 3;

        return (
          bScore - aScore ||
          new Date(b.createdAt) - new Date(a.createdAt)
        );
      });
    }

    return res.json({
      success: true,
      count: buzzes.length,
      buzzes,
    });
  } catch (error) {
    console.error("Get buzzes error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch campus buzz.",
    });
  }
};

// GET /api/buzz/mine
exports.getMyBuzzes = async (req, res) => {
  try {
    const userId = getUserId(req);

    const buzzes = await Buzz.find({ author: userId })
      .populate(populateBuzz)
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      success: true,
      count: buzzes.length,
      buzzes,
    });
  } catch (error) {
    console.error("Get my buzzes error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your buzzes.",
    });
  }
};

// GET /api/buzz/campus
exports.getCampusBuzzes = async (req, res) => {
  try {
    const userId = getUserId(req);
    const college = await getCurrentCollege(userId);

    if (!college) {
      return res.status(400).json({
        success: false,
        message:
          "Add your college to your profile to view campus buzz.",
      });
    }

    const buzzes = await Buzz.find({ college })
      .populate(populateBuzz)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return res.json({
      success: true,
      college,
      count: buzzes.length,
      buzzes,
    });
  } catch (error) {
    console.error("Get campus buzzes error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch college buzzes.",
    });
  }
};

// GET /api/buzz/:id
exports.getBuzzById = async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid buzz ID.",
      });
    }

    const buzz = await Buzz.findById(req.params.id)
      .populate(populateBuzz);

    if (!buzz) {
      return res.status(404).json({
        success: false,
        message: "Buzz not found.",
      });
    }

    return res.json({ success: true, buzz });
  } catch (error) {
    console.error("Get buzz error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch buzz.",
    });
  }
};

// POST /api/buzz
exports.createBuzz = async (req, res) => {
  try {
    const userId = getUserId(req);

    const title = clean(req.body.title);
    const content = clean(req.body.content);
    const category = clean(req.body.category) || "General";
    const imageUrl = clean(req.body.imageUrl);

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: "Title and content are required.",
      });
    }

    if (title.length > 150 || content.length > 5000) {
      return res.status(400).json({
        success: false,
        message: "Title or content is too long.",
      });
    }

    if (!CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category.",
      });
    }

    if (!validUrl(imageUrl)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid image URL.",
      });
    }

    const college = await getCurrentCollege(userId);

    const created = await Buzz.create({
      title,
      content,
      category,
      imageUrl,
      college,
      author: userId,
    });

    const buzz = await Buzz.findById(created._id)
      .populate(populateBuzz);

    return res.status(201).json({
      success: true,
      message: "Campus buzz published successfully.",
      buzz,
    });
  } catch (error) {
    console.error("Create buzz error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create buzz.",
    });
  }
};

// PUT /api/buzz/:id
exports.updateBuzz = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid buzz ID.",
      });
    }

    const buzz = await Buzz.findById(req.params.id);

    if (!buzz) {
      return res.status(404).json({
        success: false,
        message: "Buzz not found.",
      });
    }

    if (String(buzz.author) !== userId) {
      return res.status(403).json({
        success: false,
        message: "You can edit only your own buzz.",
      });
    }

    const fields = [
      "title",
      "content",
      "category",
      "imageUrl",
    ];

    for (const field of fields) {
      if (req.body[field] !== undefined) {
        buzz[field] = clean(req.body[field]);
      }
    }

    if (!buzz.title || !buzz.content) {
      return res.status(400).json({
        success: false,
        message: "Title and content are required.",
      });
    }

    if (
      buzz.title.length > 150 ||
      buzz.content.length > 5000 ||
      !CATEGORIES.includes(buzz.category) ||
      !validUrl(buzz.imageUrl)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid buzz details.",
      });
    }

    await buzz.save();
    await buzz.populate(populateBuzz);

    return res.json({
      success: true,
      message: "Buzz updated successfully.",
      buzz,
    });
  } catch (error) {
    console.error("Update buzz error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update buzz.",
    });
  }
};

// DELETE /api/buzz/:id
exports.deleteBuzz = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid buzz ID.",
      });
    }

    const buzz = await Buzz.findById(req.params.id);

    if (!buzz) {
      return res.status(404).json({
        success: false,
        message: "Buzz not found.",
      });
    }

    if (String(buzz.author) !== userId) {
      return res.status(403).json({
        success: false,
        message: "You can delete only your own buzz.",
      });
    }

    await buzz.deleteOne();

    return res.json({
      success: true,
      message: "Buzz deleted successfully.",
    });
  } catch (error) {
    console.error("Delete buzz error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete buzz.",
    });
  }
};

// POST /api/buzz/:id/like
exports.toggleLike = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid buzz ID.",
      });
    }

    const buzz = await Buzz.findById(req.params.id);

    if (!buzz) {
      return res.status(404).json({
        success: false,
        message: "Buzz not found.",
      });
    }

    const alreadyLiked = buzz.likes.some(
      (id) => String(id) === userId
    );

    if (alreadyLiked) {
      buzz.likes = buzz.likes.filter(
        (id) => String(id) !== userId
      );
    } else {
      buzz.likes.push(userId);
    }

    await buzz.save();

    return res.json({
      success: true,
      liked: !alreadyLiked,
      likesCount: buzz.likes.length,
      message: alreadyLiked ? "Like removed." : "Buzz liked.",
    });
  } catch (error) {
    console.error("Toggle like error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update like.",
    });
  }
};

// POST /api/buzz/:id/comments
exports.addComment = async (req, res) => {
  try {
    const userId = getUserId(req);
    const text = clean(req.body.text);

    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid buzz ID.",
      });
    }

    if (!text || text.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Comment must be between 1 and 1000 characters.",
      });
    }

    const buzz = await Buzz.findById(req.params.id);

    if (!buzz) {
      return res.status(404).json({
        success: false,
        message: "Buzz not found.",
      });
    }

    buzz.comments.push({
      user: userId,
      text,
    });

    await buzz.save();
    await buzz.populate(populateBuzz);

    return res.status(201).json({
      success: true,
      message: "Comment added successfully.",
      buzz,
    });
  } catch (error) {
    console.error("Add comment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add comment.",
    });
  }
};

// DELETE /api/buzz/:id/comments/:commentId
exports.deleteComment = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (
      !validId(req.params.id) ||
      !validId(req.params.commentId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid buzz or comment ID.",
      });
    }

    const buzz = await Buzz.findById(req.params.id);

    if (!buzz) {
      return res.status(404).json({
        success: false,
        message: "Buzz not found.",
      });
    }

    const comment = buzz.comments.id(req.params.commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found.",
      });
    }

    const isCommentOwner = String(comment.user) === userId;
    const isBuzzOwner = String(buzz.author) === userId;

    if (!isCommentOwner && !isBuzzOwner) {
      return res.status(403).json({
        success: false,
        message: "Not allowed to delete this comment.",
      });
    }

    buzz.comments.pull(req.params.commentId);
    await buzz.save();

    return res.json({
      success: true,
      message: "Comment deleted successfully.",
    });
  } catch (error) {
    console.error("Delete comment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete comment.",
    });
  }
};
