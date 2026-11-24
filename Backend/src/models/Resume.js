
const mongoose = require("mongoose");

const educationSchema = new mongoose.Schema(
  {
    institution: { type: String, trim: true, default: "" },
    degree: { type: String, trim: true, default: "" },
    fieldOfStudy: { type: String, trim: true, default: "" },
    startDate: { type: String, default: "" },
    endDate: { type: String, default: "" },
    grade: { type: String, trim: true, default: "" },
    description: { type: String, default: "" },
  },
  { _id: true }
);

const experienceSchema = new mongoose.Schema(
  {
    company: { type: String, trim: true, default: "" },
    position: { type: String, trim: true, default: "" },
    location: { type: String, trim: true, default: "" },
    startDate: { type: String, default: "" },
    endDate: { type: String, default: "" },
    currentlyWorking: { type: Boolean, default: false },
    description: { type: String, default: "" },
  },
  { _id: true }
);

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, default: "" },
    description: { type: String, default: "" },
    technologies: [{ type: String, trim: true }],
    projectUrl: { type: String, trim: true, default: "" },
    githubUrl: { type: String, trim: true, default: "" },
  },
  { _id: true }
);

const certificationSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: "" },
    issuer: { type: String, trim: true, default: "" },
    date: { type: String, default: "" },
    credentialUrl: { type: String, trim: true, default: "" },
  },
  { _id: true }
);

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    resumeTitle: {
      type: String,
      trim: true,
      default: "My Resume",
      maxlength: 120,
    },

    template: {
      type: String,
      enum: ["classic", "modern", "minimal"],
      default: "classic",
    },

    personalDetails: {
      fullName: { type: String, trim: true, default: "" },
      email: { type: String, trim: true, default: "" },
      phone: { type: String, trim: true, default: "" },
      address: { type: String, trim: true, default: "" },
      linkedin: { type: String, trim: true, default: "" },
      github: { type: String, trim: true, default: "" },
      portfolio: { type: String, trim: true, default: "" },
    },

    professionalSummary: {
      type: String,
      default: "",
      maxlength: 3000,
    },

    education: [educationSchema],
    experience: [experienceSchema],
    projects: [projectSchema],

    skills: {
      technical: [{ type: String, trim: true }],
      soft: [{ type: String, trim: true }],
    },

    certifications: [certificationSchema],

    achievements: [{ type: String, trim: true }],
    languages: [{ type: String, trim: true }],

    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

resumeSchema.index({ user: 1, updatedAt: -1 });

module.exports = mongoose.model("Resume", resumeSchema);
