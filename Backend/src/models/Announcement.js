
const mongoose = require("mongoose");

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: 5000,
    },

    category: {
      type: String,
      enum: [
        "General",
        "Academic",
        "Placement",
        "Event",
        "Exam",
        "Scholarship",
        "Important",
        "Other",
      ],
      default: "General",
    },

    imageUrl: {
      type: String,
      trim: true,
      default: "",
    },

    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    college: {
      type: String,
      trim: true,
      default: "",
    },

    isPinned: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

announcementSchema.index({
  college: 1,
  createdAt: -1,
});

announcementSchema.index({
  author: 1,
  createdAt: -1,
});

module.exports =
  mongoose.models.Announcement ||
  mongoose.model(
    "Announcement",
    announcementSchema
  );
 