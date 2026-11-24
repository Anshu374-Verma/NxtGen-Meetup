
const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
  },
  { timestamps: true }
);

const buzzSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },

    category: {
      type: String,
      enum: [
        "General",
        "Campus Life",
        "Academics",
        "Events",
        "Clubs",
        "Placements",
        "Other",
      ],
      default: "General",
    },

    imageUrl: {
      type: String,
      trim: true,
      default: "",
    },

    college: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
      index: true,
    },

    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    comments: [commentSchema],
  },
  { timestamps: true }
);

buzzSchema.index({
  title: "text",
  content: "text",
});

buzzSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Buzz", buzzSchema);
