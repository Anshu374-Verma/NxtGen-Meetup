
const Message = require("../models/Message");
const Connection = require("../models/Connection");

const {
  canChat,
  validId,
} = require("../config/chatAccess");

function getMyId(req) {
  return String(
    req.user?._id ||
    req.user?.id ||
    req.user?.userId ||
    ""
  );
}

function sendError(res, status, message) {
  return res.status(status).json({
    success: false,
    message,
  });
}

// GET /api/chat/users
exports.getChatUsers = async (req, res) => {
  try {
    const myId = getMyId(req);

    if (!validId(myId)) {
      return sendError(res, 401, "Unauthorized");
    }

    const connections = await Connection.find({
      status: "accepted",
      $or: [
        { sender: myId },
        { receiver: myId },
      ],
    })
      .populate(
        "sender",
        "name email role profileImage headline"
      )
      .populate(
        "receiver",
        "name email role profileImage headline"
      );

    const users = await Promise.all(
      connections.map(async (connection) => {
        const senderId = String(
          connection.sender?._id ||
          connection.sender ||
          ""
        );

        const otherUser =
          senderId === myId
            ? connection.receiver
            : connection.sender;

        if (!otherUser?._id) {
          return null;
        }

        const otherId = String(otherUser._id);

        const [lastMessage, unreadCount] =
          await Promise.all([
            Message.findOne({
              $or: [
                {
                  sender: myId,
                  receiver: otherId,
                },
                {
                  sender: otherId,
                  receiver: myId,
                },
              ],
            })
              .sort({ createdAt: -1 })
              .lean(),

            Message.countDocuments({
              sender: otherId,
              receiver: myId,
              readAt: null,
            }),
          ]);

        return {
          user: otherUser,
          lastMessage,
          unreadCount,
        };
      })
    );

    const uniqueUsers = Array.from(
      new Map(
        users
          .filter(Boolean)
          .map((entry) => [
            String(entry.user._id),
            entry,
          ])
      ).values()
    );

    uniqueUsers.sort((a, b) => {
      const aTime = a.lastMessage?.createdAt || 0;
      const bTime = b.lastMessage?.createdAt || 0;

      return new Date(bTime) - new Date(aTime);
    });

    return res.json({
      success: true,
      users: uniqueUsers,
    });
  } catch (error) {
    console.error("getChatUsers:", error);

    return sendError(
      res,
      500,
      "Failed to load chat users"
    );
  }
};

// GET /api/chat/:userId/messages
exports.getMessages = async (req, res) => {
  try {
    const myId = getMyId(req);
    const otherId = req.params.userId;

    if (!validId(myId)) {
      return sendError(res, 401, "Unauthorized");
    }

    if (!(await canChat(myId, otherId))) {
      return sendError(
        res,
        403,
        "Only accepted connections can chat"
      );
    }

    const filter = {
      $or: [
        {
          sender: myId,
          receiver: otherId,
        },
        {
          sender: otherId,
          receiver: myId,
        },
      ],
    };

    if (req.query.before) {
      const beforeDate = new Date(
        req.query.before
      );

      if (Number.isNaN(beforeDate.getTime())) {
        return sendError(
          res,
          400,
          "Invalid date"
        );
      }

      filter.createdAt = {
        $lt: beforeDate,
      };
    }

    const messages = await Message.find(filter)
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .limit(50)
      .lean();

    return res.json({
      success: true,
      messages: messages.reverse(),
      hasMore: messages.length === 50,
    });
  } catch (error) {
    console.error("getMessages:", error);

    return sendError(
      res,
      500,
      "Failed to load messages"
    );
  }
};

// POST /api/chat/:userId/messages
exports.sendMessage = async (req, res) => {
  try {
    const sender = getMyId(req);
    const receiver = req.params.userId;
    const text = req.body?.text;

    if (!validId(sender)) {
      return sendError(res, 401, "Unauthorized");
    }

    if (
      typeof text !== "string" ||
      !text.trim()
    ) {
      return sendError(
        res,
        400,
        "Message cannot be empty"
      );
    }

    if (text.trim().length > 2000) {
      return sendError(
        res,
        400,
        "Message exceeds 2000 characters"
      );
    }

    if (!(await canChat(sender, receiver))) {
      return sendError(
        res,
        403,
        "You are not connected"
      );
    }

    const message = await Message.create({
      sender,
      receiver,
      text: text.trim(),
    });

    const io = req.app.get("io");

    if (io) {
      io.to(`user:${sender}`)
        .to(`user:${receiver}`)
        .emit("chat:message", message);
    }

    return res.status(201).json({
      success: true,
      message,
    });
  } catch (error) {
    console.error("sendMessage:", error);

    return sendError(
      res,
      500,
      "Failed to send message"
    );
  }
};

// PATCH /api/chat/:userId/read
exports.markMessagesRead = async (req, res) => {
  try {
    const myId = getMyId(req);
    const otherId = req.params.userId;

    if (!validId(myId)) {
      return sendError(res, 401, "Unauthorized");
    }

    if (!(await canChat(myId, otherId))) {
      return sendError(
        res,
        403,
        "You are not connected"
      );
    }

    const now = new Date();

    const result = await Message.updateMany(
      {
        sender: otherId,
        receiver: myId,
        readAt: null,
      },
      {
        $set: {
          readAt: now,
        },
      }
    );

    const io = req.app.get("io");

    if (io && result.modifiedCount > 0) {
      io.to(`user:${otherId}`).emit(
        "chat:read",
        {
          by: myId,
          readAt: now,
        }
      );
    }

    return res.json({
      success: true,
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error("markMessagesRead:", error);

    return sendError(
      res,
      500,
      "Failed to mark messages as read"
    );
  }
};
