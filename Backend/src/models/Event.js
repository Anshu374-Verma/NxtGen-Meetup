
const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Event title is required"],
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
        "Workshop",
        "Seminar",
        "Hackathon",
        "Networking",
        "Alumni Meetup",
        "Cultural",
        "Sports",
        "Placement",
        "Other",
      ],
      default: "Other",
    },

    eventType: {
      type: String,
      enum: ["Online", "Offline", "Hybrid"],
      default: "Offline",
    },

    date: {
      type: Date,
      required: [true, "Event date is required"],
    },

    endDate: {
      type: Date,
      default: null,
    },

    venue: {
      type: String,
      trim: true,
      maxlength: 250,
      default: "",
    },

    meetingLink: {
      type: String,
      trim: true,
      default: "",
    },

    college: {
      type: String,
      trim: true,
      default: "",
    },

    imageUrl: {
      type: String,
      trim: true,
      default: "",
    },

    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    attendees: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    capacity: {
      type: Number,
      default: null,
      min: 1,
    },
  },
  { timestamps: true }
);

eventSchema.index({ date: 1 });
eventSchema.index({ organizer: 1, date: 1 });
eventSchema.index({ college: 1, date: 1 });

module.exports = mongoose.model("Event", eventSchema);
