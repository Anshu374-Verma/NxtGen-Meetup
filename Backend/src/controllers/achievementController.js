
const mongoose = require("mongoose");
const Achievement = require("../models/Achievement");

const CATEGORIES = [
  "Academic",
  "Competition",
  "Certification",
  "Sports",
  "Hackathon",
  "Leadership",
  "Other",
];

function validUrl(value) {
  if (!value) return true;

  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
}

function normalizeText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function validateAchievement(body) {
  const title = normalizeText(body.title);
  const description = normalizeText(body.description);
  const organization = normalizeText(body.organization);
  const category = body.category || "Other";
  const certificateUrl = normalizeText(body.certificateUrl);
  const imageUrl = normalizeText(body.imageUrl);

  if (!title) {
    return { error: "Achievement title is required." };
  }

  if (title.length > 150) {
    return { error: "Title cannot exceed 150 characters." };
  }

  if (description.length > 3000) {
    return {
      error: "Description cannot exceed 3000 characters.",
    };
  }

  if (organization.length > 150) {
    return {
      error: "Organization cannot exceed 150 characters.",
    };
  }

  if (!CATEGORIES.includes(category)) {
    return { error: "Invalid achievement category." };
  }

  if (!validUrl(certificateUrl) || !validUrl(imageUrl)) {
    return {
      error: "Please provide valid http or https URLs.",
    };
  }

  let achievementDate = null;

  if (body.achievementDate) {
    achievementDate = new Date(body.achievementDate);

    if (Number.isNaN(achievementDate.getTime())) {
      return { error: "Invalid achievement date." };
    }
  }

  return {
    data: {
      title,
      description,
      organization,
      category,
      certificateUrl,
      imageUrl,
      achievementDate,
    },
  };
}

// GET /api/achievements
exports.getAchievements = async (req, res) => {
  try {
    const search = normalizeText(req.query.search);
    const category = normalizeText(req.query.category);

    const filter = {};

    if (category) {
      if (!CATEGORIES.includes(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category.",
        });
      }

      filter.category = category;
    }

    if (search) {
      filter.$text = { $search: search };
    }

    const achievements = await Achievement.find(filter)
      .populate("owner", "name email role college")
      .sort({ createdAt: -1 })
      .limit(100);

    return res.status(200).json({
      success: true,
      achievements,
    });
  } catch (error) {
    console.error("Get achievements error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load achievements.",
    });
  }
};

// GET /api/achievements/mine
exports.getMyAchievements = async (req, res) => {
  try {
    const achievements = await Achievement.find({
      owner: req.user.id,
    })
      .populate("owner", "name email role college")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      achievements,
    });
  } catch (error) {
    console.error("Get my achievements error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load your achievements.",
    });
  }
};

// GET /api/achievements/:id
exports.getAchievementById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid achievement ID.",
      });
    }

    const achievement = await Achievement.findById(
      req.params.id
    ).populate("owner", "name email role college");

    if (!achievement) {
      return res.status(404).json({
        success: false,
        message: "Achievement not found.",
      });
    }

    return res.status(200).json({
      success: true,
      achievement,
    });
  } catch (error) {
    console.error("Get achievement error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load achievement.",
    });
  }
};

// POST /api/achievements
exports.createAchievement = async (req, res) => {
  try {
    const result = validateAchievement(req.body || {});

    if (result.error) {
      return res.status(400).json({
        success: false,
        message: result.error,
      });
    }

    const achievement = await Achievement.create({
      ...result.data,
      owner: req.user.id,
    });

    await achievement.populate(
      "owner",
      "name email role college"
    );

    return res.status(201).json({
      success: true,
      message: "Achievement added successfully.",
      achievement,
    });
  } catch (error) {
    console.error("Create achievement error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create achievement.",
    });
  }
};

// PUT /api/achievements/:id
exports.updateAchievement = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid achievement ID.",
      });
    }

    const result = validateAchievement(req.body || {});

    if (result.error) {
      return res.status(400).json({
        success: false,
        message: result.error,
      });
    }

    const achievement = await Achievement.findOneAndUpdate(
      {
        _id: req.params.id,
        owner: req.user.id,
      },
      { $set: result.data },
      {
        new: true,
        runValidators: true,
      }
    ).populate("owner", "name email role college");

    if (!achievement) {
      return res.status(404).json({
        success: false,
        message: "Achievement not found or access denied.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Achievement updated successfully.",
      achievement,
    });
  } catch (error) {
    console.error("Update achievement error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update achievement.",
    });
  }
};

// DELETE /api/achievements/:id
exports.deleteAchievement = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid achievement ID.",
      });
    }

    const achievement = await Achievement.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!achievement) {
      return res.status(404).json({
        success: false,
        message: "Achievement not found or access denied.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Achievement deleted successfully.",
    });
  } catch (error) {
    console.error("Delete achievement error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete achievement.",
    });
  }
};
