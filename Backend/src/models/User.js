
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    // =========================
    // BASIC INFORMATION
    // =========================

    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    mobile: {
      type: String,
      required: true,
      unique: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["student", "alumni", "recruiter", "admin"],
      default: "student",
    },

    verificationStatus: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
    },

    // =========================
    // ACADEMIC INFORMATION
    // =========================

    college: {
      type: String,
      trim: true,
      default: "",
    },

    department: {
      type: String,
      trim: true,
      default: "",
    },

    batchYear: {
      type: String,
      trim: true,
      default: "",
    },

    // =========================
    // PROFESSIONAL INFORMATION
    // =========================

    company: {
      type: String,
      trim: true,
      default: "",
    },

    jobRole: {
      type: String,
      trim: true,
      default: "",
    },

    // =========================
    // PROFILE
    // =========================

    headline: {
      type: String,
      trim: true,
      default: "",
    },

    about: {
      type: String,
      trim: true,
      default: "",
    },

    location: {
      type: String,
      trim: true,
      default: "",
    },

    profileImage: {
      type: String,
      default: "",
    },

    skills: {
      type: [String],
      default: [],
    },

    // =========================
    // PROJECTS
    // =========================

    projects: [
      {
        title: {
          type: String,
          trim: true,
        },

        description: {
          type: String,
          trim: true,
        },

        technologies: {
          type: [String],
          default: [],
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate Mongoose model compilation
const User =
  mongoose.models.User || mongoose.model("User", userSchema);

module.exports = User;
