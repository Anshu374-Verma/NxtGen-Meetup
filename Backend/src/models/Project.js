const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: 5000,
    },

    technologies: [
      {
        type: String,
        trim: true,
      },
    ],

    category: {
      type: String,
      enum: [
        "Web Development",
        "Mobile App",
        "AI / ML",
        "Data Science",
        "Cybersecurity",
        "IoT",
        "Other",
      ],
      default: "Other",
    },

    githubUrl: {
      type: String,
      trim: true,
      default: "",
    },

    liveUrl: {
      type: String,
      trim: true,
      default: "",
    },

    imageUrl: {
      type: String,
      trim: true,
      default: "",
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

projectSchema.index({
  title: "text",
  description: "text",
  technologies: "text",
});

module.exports = mongoose.model("Project", projectSchema);