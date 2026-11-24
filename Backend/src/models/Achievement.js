
const mongoose = require("mongoose");

const achievementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Achievement title is required."],
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: "",
    },

    category: {
      type: String,
      enum: [
        "Academic",
        "Competition",
        "Certification",
        "Sports",
        "Hackathon",
        "Leadership",
        "Other",
      ],
      default: "Other",
    },

    organization: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },

    achievementDate: {
      type: Date,
      default: null,
    },

    certificateUrl: {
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

achievementSchema.index({
  title: "text",
  description: "text",
  organization: "text",
});

module.exports = mongoose.model(
  "Achievement",
  achievementSchema
);
