
const mongoose = require("mongoose");

const User = require("../models/User");
const AcademicIdentity = require("../models/AcademicIdentity");
const Connection = require("../models/Connection");

// ====================================
// HELPERS
// ====================================

const getUserId = (req) =>
  req.user?._id || req.user?.id || req.userId;

const normalizeCollege = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

const collegeAliases = new Set(
  [
    "SAREC",
    "SAREC Mirzapur",
    "SAREC Mirzapur Uttar Pradesh",
    "Samrat Ashok Rajkiya Engineering College",
    "Samrat Ashok Rajkiya Engineering College Mirzapur",
    "Samrat Ashok Rajkiya Engineering College Mirzapur Uttar Pradesh",
    "Rajkiya Engineering College Mirzapur",
    "Rajkiya Engineering College Mirzapur Uttar Pradesh",
  ].map(normalizeCollege)
);

const isSameCollege = (first, second) => {
  const a = normalizeCollege(first);
  const b = normalizeCollege(second);

  if (!a || !b) return false;

  return (
    a === b ||
    (collegeAliases.has(a) && collegeAliases.has(b))
  );
};

const validUserId = (id) =>
  Boolean(id && mongoose.isValidObjectId(id));

const errorResponse = (res, status, message) =>
  res.status(status).json({
    success: false,
    message,
  });

// ====================================
// SEND CONNECTION REQUEST
// POST /api/connections/:alumniId
// ====================================

exports.sendConnectionRequest = async (req, res) => {
  try {
    const senderId = getUserId(req);
    const receiverId = req.params.alumniId;

    if (!validUserId(senderId)) {
      return errorResponse(res, 401, "Please login again.");
    }

    if (!validUserId(receiverId)) {
      return errorResponse(res, 400, "Invalid alumni ID.");
    }

    if (String(senderId) === String(receiverId)) {
      return errorResponse(
        res,
        400,
        "You cannot connect with yourself."
      );
    }

    const message = req.body?.message ?? "";

    if (
      typeof message !== "string" ||
      message.length > 500
    ) {
      return errorResponse(
        res,
        400,
        "Message must be 500 characters or less."
      );
    }

    const [
      sender,
      receiver,
      senderAcademic,
      receiverAcademic,
    ] = await Promise.all([
      User.findById(senderId).select("role").lean(),
      User.findById(receiverId).select("role").lean(),
      AcademicIdentity.findOne({
        user: senderId,
      }).lean(),
      AcademicIdentity.findOne({
        user: receiverId,
      }).lean(),
    ]);

    if (!sender || !receiver) {
      return errorResponse(res, 404, "User not found.");
    }

    if (sender.role !== "student") {
      return errorResponse(
        res,
        403,
        "Only students can send connection requests."
      );
    }

    if (receiver.role !== "alumni") {
      return errorResponse(
        res,
        400,
        "Connection requests can only be sent to alumni."
      );
    }

    if (
      !senderAcademic?.college ||
      !receiverAcademic?.college ||
      !isSameCollege(
        senderAcademic.college,
        receiverAcademic.college
      )
    ) {
      return errorResponse(
        res,
        403,
        "You can only connect with alumni from your college."
      );
    }

    const existing = await Connection.findOne({
      $or: [
        {
          sender: senderId,
          receiver: receiverId,
        },
        {
          sender: receiverId,
          receiver: senderId,
        },
      ],
    }).lean();

    if (existing) {
      return res.status(409).json({
        success: false,
        message:
          "A connection request already exists between these users.",
        status: existing.status,
      });
    }

    const connection = await Connection.create({
      sender: senderId,
      receiver: receiverId,
      message: message.trim(),
      status: "pending",
    });

    return res.status(201).json({
      success: true,
      message: "Connection request sent successfully.",
      connection: {
        _id: connection._id,
        sender: connection.sender,
        receiver: connection.receiver,
        status: connection.status,
        createdAt: connection.createdAt,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return errorResponse(
        res,
        409,
        "Connection request already exists."
      );
    }

    console.error("Connection request error:", error);

    return errorResponse(
      res,
      500,
      "Failed to send connection request."
    );
  }
};

// ====================================
// ALUMNI RECEIVED REQUESTS
// GET /api/connections/requests
// ====================================

exports.getPendingRequests = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!validUserId(userId)) {
      return errorResponse(res, 401, "Please login again.");
    }

    const user = await User.findById(userId)
      .select("role")
      .lean();

    if (!user) {
      return errorResponse(res, 404, "User not found.");
    }

    if (user.role !== "alumni") {
      return errorResponse(
        res,
        403,
        "Only alumni can view received connection requests."
      );
    }

    const requests = await Connection.find({
      receiver: userId,
      status: "pending",
    })
      .populate(
        "sender",
        "name headline profileImage role"
      )
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    console.error(
      "Get pending requests error:",
      error
    );

    return errorResponse(
      res,
      500,
      "Failed to load connection requests."
    );
  }
};

// ====================================
// ACCEPT CONNECTION REQUEST
// PATCH /api/connections/:connectionId/accept
// ====================================

exports.acceptConnectionRequest = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { connectionId } = req.params;

    if (!validUserId(userId)) {
      return errorResponse(res, 401, "Please login again.");
    }

    if (!validUserId(connectionId)) {
      return errorResponse(
        res,
        400,
        "Invalid connection ID."
      );
    }

    const user = await User.findById(userId)
      .select("role")
      .lean();

    if (!user || user.role !== "alumni") {
      return errorResponse(
        res,
        403,
        "Only alumni can accept requests."
      );
    }

    const connection =
      await Connection.findOneAndUpdate(
        {
          _id: connectionId,
          receiver: userId,
          status: "pending",
        },
        {
          $set: {
            status: "accepted",
          },
        },
        {
          new: true,
          runValidators: true,
        }
      );

    if (!connection) {
      return errorResponse(
        res,
        404,
        "Pending request not found or you are not authorized."
      );
    }

    return res.status(200).json({
      success: true,
      message:
        "Connection request accepted successfully.",
      connection,
    });
  } catch (error) {
    console.error(
      "Accept connection error:",
      error
    );

    return errorResponse(
      res,
      500,
      "Failed to accept connection request."
    );
  }
};

// ====================================
// REJECT CONNECTION REQUEST
// PATCH /api/connections/:connectionId/reject
// ====================================

exports.rejectConnectionRequest = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { connectionId } = req.params;

    if (!validUserId(userId)) {
      return errorResponse(res, 401, "Please login again.");
    }

    if (!validUserId(connectionId)) {
      return errorResponse(
        res,
        400,
        "Invalid connection ID."
      );
    }

    const user = await User.findById(userId)
      .select("role")
      .lean();

    if (!user || user.role !== "alumni") {
      return errorResponse(
        res,
        403,
        "Only alumni can reject requests."
      );
    }

    const connection =
      await Connection.findOneAndUpdate(
        {
          _id: connectionId,
          receiver: userId,
          status: "pending",
        },
        {
          $set: {
            status: "rejected",
          },
        },
        {
          new: true,
          runValidators: true,
        }
      );

    if (!connection) {
      return errorResponse(
        res,
        404,
        "Pending request not found or you are not authorized."
      );
    }

    return res.status(200).json({
      success: true,
      message: "Connection request rejected.",
      connection,
    });
  } catch (error) {
    console.error(
      "Reject connection error:",
      error
    );

    return errorResponse(
      res,
      500,
      "Failed to reject connection request."
    );
  }
};

// ====================================
// MY NETWORK - ACCEPTED CONNECTIONS
// GET /api/connections/my-network
// ====================================

exports.getMyNetwork = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!validUserId(userId)) {
      return errorResponse(res, 401, "Please login again.");
    }

    const connections = await Connection.find({
      status: "accepted",
      $or: [
        { sender: userId },
        { receiver: userId },
      ],
    })
      .populate(
        "sender",
        "name headline profileImage role location"
      )
      .populate(
        "receiver",
        "name headline profileImage role location"
      )
      .sort({ updatedAt: -1 })
      .lean();

    const network = connections
      .filter(
        (connection) =>
          connection.sender && connection.receiver
      )
      .map((connection) => {
        const isSender =
          String(connection.sender._id) ===
          String(userId);

        return {
          _id: connection._id,
          connectionId: connection._id,
          user: isSender
            ? connection.receiver
            : connection.sender,
          status: connection.status,
          connectedAt:
            connection.updatedAt ||
            connection.createdAt,
        };
      });

    return res.status(200).json({
      success: true,
      count: network.length,
      connections: network,
    });
  } catch (error) {
    console.error("Get my network error:", error);

    return errorResponse(
      res,
      500,
      "Failed to load your network."
    );
  }
};

// ====================================
// SENT CONNECTION REQUESTS
// GET /api/connections/sent
// ====================================

exports.getSentRequests = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!validUserId(userId)) {
      return errorResponse(res, 401, "Please login again.");
    }

    const requests = await Connection.find({
      sender: userId,
    })
      .populate(
        "receiver",
        "name headline profileImage role location"
      )
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    console.error("Get sent requests error:", error);

    return errorResponse(
      res,
      500,
      "Failed to load sent requests."
    );
  }
};
