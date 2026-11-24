
const mongoose = require("mongoose");

const connectionSchema = new mongoose.Schema(
  {
    // User who sends the connection request
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // User who receives the request
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Purpose of connection
    message: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    // Request status
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate requests in the same direction
connectionSchema.index(
  { sender: 1, receiver: 1 },
  { unique: true }
);

// Prevent connecting to yourself
connectionSchema.pre("validate", function (next) {
  if (
    this.sender &&
    this.receiver &&
    String(this.sender) === String(this.receiver)
  ) {
    this.invalidate(
      "receiver",
      "You cannot connect with yourself."
    );
  }
});

const Connection =
  mongoose.models.Connection ||
  mongoose.model("Connection", connectionSchema);

module.exports = Connection;
