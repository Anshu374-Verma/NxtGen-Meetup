const mongoose = require("mongoose");
const Project = require("../models/Project");

const CATEGORIES = [
  "Web Development",
  "Mobile App",
  "AI / ML",
  "Data Science",
  "Cybersecurity",
  "IoT",
  "Other",
];

function getUserId(req) {
  return (
    req.user?._id ||
    req.user?.id ||
    req.user?.userId ||
    null
  );
}

function isValidUrl(value) {
  if (!value) return true;

  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" ||
      url.protocol === "http:"
    );
  } catch {
    return false;
  }
}

function parseTechnologies(value) {
  const items = Array.isArray(value)
    ? value
    : typeof value === "string"
    ? value.split(",")
    : [];

  return [
    ...new Set(
      items
        .filter((item) => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean)
    ),
  ].slice(0, 20);
}

function validateProject(body) {
  const title = String(body.title || "").trim();
  const description = String(body.description || "").trim();

  if (!title) return "Project title is required.";
  if (title.length > 150) return "Title is too long.";

  if (!description) return "Description is required.";
  if (description.length > 5000) {
    return "Description is too long.";
  }

  if (
    body.category &&
    !CATEGORIES.includes(body.category)
  ) {
    return "Invalid project category.";
  }

  for (const field of ["githubUrl", "liveUrl", "imageUrl"]) {
    if (!isValidUrl(body[field])) {
      return `Invalid ${field}. Use an HTTP or HTTPS URL.`;
    }
  }

  return null;
}

// GET /api/projects
exports.getProjects = async (req, res) => {
  try {
    const { search = "", category = "" } = req.query;

    const filter = {};

    if (category && CATEGORIES.includes(category)) {
      filter.category = category;
    }

    if (search.trim()) {
      const safeSearch = search
        .trim()
        .slice(0, 100)
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { title: { $regex: safeSearch, $options: "i" } },
        {
          description: {
            $regex: safeSearch,
            $options: "i",
          },
        },
        {
          technologies: {
            $regex: safeSearch,
            $options: "i",
          },
        },
      ];
    }

    const projects = await Project.find(filter)
      .populate("owner", "name email role college")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return res.json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    console.error("Get projects error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch projects.",
    });
  }
};

// GET /api/projects/mine
exports.getMyProjects = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
    }

    const projects = await Project.find({
      owner: userId,
    })
      .populate("owner", "name email role college")
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      success: true,
      projects,
    });
  } catch (error) {
    console.error("Get my projects error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your projects.",
    });
  }
};

// GET /api/projects/:id
exports.getProjectById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID.",
      });
    }

    const project = await Project.findById(req.params.id)
      .populate("owner", "name email role college")
      .lean();

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    return res.json({
      success: true,
      project,
    });
  } catch (error) {
    console.error("Get project error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch project.",
    });
  }
};

// POST /api/projects
exports.createProject = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
    }

    const validationError = validateProject(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const project = await Project.create({
      title: req.body.title.trim(),
      description: req.body.description.trim(),
      category: req.body.category || "Other",
      technologies: parseTechnologies(
        req.body.technologies
      ),
      githubUrl: req.body.githubUrl || "",
      liveUrl: req.body.liveUrl || "",
      imageUrl: req.body.imageUrl || "",
      owner: userId,
    });

    await project.populate(
      "owner",
      "name email role college"
    );

    return res.status(201).json({
      success: true,
      message: "Project created successfully.",
      project,
    });
  } catch (error) {
    console.error("Create project error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create project.",
    });
  }
};

// PUT /api/projects/:id
exports.updateProject = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID.",
      });
    }

    const validationError = validateProject(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const updates = {
      title: req.body.title.trim(),
      description: req.body.description.trim(),
      category: req.body.category || "Other",
      technologies: parseTechnologies(
        req.body.technologies
      ),
      githubUrl: req.body.githubUrl || "",
      liveUrl: req.body.liveUrl || "",
      imageUrl: req.body.imageUrl || "",
    };

    const project = await Project.findOneAndUpdate(
      {
        _id: req.params.id,
        owner: userId,
      },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).populate("owner", "name email role college");

    if (!project) {
      return res.status(404).json({
        success: false,
        message:
          "Project not found or you do not have permission.",
      });
    }

    return res.json({
      success: true,
      message: "Project updated successfully.",
      project,
    });
  } catch (error) {
    console.error("Update project error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update project.",
    });
  }
};

// DELETE /api/projects/:id
exports.deleteProject = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized.",
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID.",
      });
    }

    const project = await Project.findOneAndDelete({
      _id: req.params.id,
      owner: userId,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message:
          "Project not found or you do not have permission.",
      });
    }

    return res.json({
      success: true,
      message: "Project deleted successfully.",
    });
  } catch (error) {
    console.error("Delete project error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete project.",
    });
  }
};