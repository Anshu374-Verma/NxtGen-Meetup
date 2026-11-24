
const mongoose = require("mongoose");
const Resume = require("../models/Resume");

const ALLOWED_FIELDS = [
  "resumeTitle",
  "template",
  "personalDetails",
  "professionalSummary",
  "education",
  "experience",
  "projects",
  "skills",
  "certifications",
  "achievements",
  "languages",
  "isDefault",
];

function getUserId(req) {
  const user = req.user;

  if (!user) return null;

  if (typeof user === "string") return user;

  return user._id || user.id || user.userId || null;
}

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function pickResumeFields(body = {}) {
  const result = {};

  for (const field of ALLOWED_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      result[field] = body[field];
    }
  }

  return result;
}

function handleError(res, error) {
  console.error("Resume API error:", error);

  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid resume data.",
    });
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error.",
  });
}

// CREATE RESUME
exports.createResume = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId || !isValidId(userId)) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user.",
      });
    }

    const payload = pickResumeFields(req.body);

    const existingCount = await Resume.countDocuments({
      user: userId,
    });

    if (existingCount === 0) {
      payload.isDefault = true;
    }

    if (payload.isDefault) {
      await Resume.updateMany(
        { user: userId },
        { $set: { isDefault: false } }
      );
    }

    const resume = await Resume.create({
      ...payload,
      user: userId,
    });

    return res.status(201).json({
      success: true,
      message: "Resume created successfully.",
      resume,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET ALL MY RESUMES
exports.getMyResumes = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId || !isValidId(userId)) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user.",
      });
    }

    const resumes = await Resume.find({
      user: userId,
    }).sort({
      isDefault: -1,
      updatedAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: resumes.length,
      resumes,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET SINGLE RESUME
exports.getResumeById = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId || !isValidId(userId)) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user.",
      });
    }

    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid resume ID.",
      });
    }

    const resume = await Resume.findOne({
      _id: req.params.id,
      user: userId,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found.",
      });
    }

    return res.status(200).json({
      success: true,
      resume,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// UPDATE RESUME
exports.updateResume = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId || !isValidId(userId)) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user.",
      });
    }

    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid resume ID.",
      });
    }

    const payload = pickResumeFields(req.body);

    const resume = await Resume.findOne({
      _id: req.params.id,
      user: userId,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found.",
      });
    }

    // Validate changes before changing the default resume.
    const candidate = new Resume({
      ...resume.toObject(),
      ...payload,
      user: userId,
    });

    await candidate.validate();

    if (payload.isDefault === true) {
      await Resume.updateMany(
        {
          user: userId,
          _id: { $ne: resume._id },
        },
        { $set: { isDefault: false } }
      );
    }

    Object.assign(resume, payload);
    await resume.save();

    return res.status(200).json({
      success: true,
      message: "Resume updated successfully.",
      resume,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// DELETE RESUME
exports.deleteResume = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId || !isValidId(userId)) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user.",
      });
    }

    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid resume ID.",
      });
    }

    const resume = await Resume.findOneAndDelete({
      _id: req.params.id,
      user: userId,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found.",
      });
    }

    if (resume.isDefault) {
      const nextResume = await Resume.findOne({
        user: userId,
      }).sort({ updatedAt: -1 });

      if (nextResume) {
        nextResume.isDefault = true;
        await nextResume.save();
      }
    }

    return res.status(200).json({
      success: true,
      message: "Resume deleted successfully.",
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// SET DEFAULT RESUME
exports.setDefaultResume = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId || !isValidId(userId)) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized user.",
      });
    }

    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid resume ID.",
      });
    }

    const resume = await Resume.findOne({
      _id: req.params.id,
      user: userId,
    });

    if (!resume) {
      return res.status(404).json({
        success: false,
        message: "Resume not found.",
      });
    }

    await Resume.updateMany(
      { user: userId },
      { $set: { isDefault: false } }
    );

    resume.isDefault = true;
    await resume.save();

    return res.status(200).json({
      success: true,
      message: "Default resume updated successfully.",
      resume,
    });
  } catch (error) {
    return handleError(res, error);
  }
};
