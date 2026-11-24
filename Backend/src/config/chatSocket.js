
const jwt = require("jsonwebtoken");

const {
  canChat,
  validId,
} = require("../config/chatAccess");

const onlineUsers = new Map();

function setupChatSocket(io) {
  // Authenticate every socket connection
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(
          new Error("Authentication required")
        );
      }

      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
      );

      const userId = String(
        decoded.id ||
        decoded._id ||
        decoded.userId ||
        ""
      );

      if (!validId(userId)) {
        return next(
          new Error("Invalid user ID")
        );
      }

      socket.data.userId = userId;

      next();
    } catch (error) {
      next(
        new Error("Invalid or expired token")
      );
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId;

    socket.join(`user:${userId}`);

    const previousCount =
      onlineUsers.get(userId) || 0;

    onlineUsers.set(
      userId,
      previousCount + 1
    );

    // Notify only accepted connections of presence
    async function notifyConnections(online) {
      try {
        const Connection = require(
          "../models/Connection"
        );

        const connections = await Connection.find({
          status: "accepted",
          $or: [
            { sender: userId },
            { receiver: userId },
          ],
        }).select("sender receiver");

        const peers = new Set();

        connections.forEach((connection) => {
          const sender = String(
            connection.sender
          );

          const receiver = String(
            connection.receiver
          );

          peers.add(
            sender === userId
              ? receiver
              : sender
          );
        });

        peers.forEach((peerId) => {
          io.to(`user:${peerId}`).emit(
            "chat:presence",
            {
              userId,
              online,
            }
          );
        });
      } catch (error) {
        console.error(
          "Presence notification:",
          error
        );
      }
    }

    if (previousCount === 0) {
      notifyConnections(true);
    }

    // Return only accepted connections' online IDs
    socket.on("chat:presence:get", async () => {
      try {
        const Connection = require(
          "../models/Connection"
        );

        const connections = await Connection.find({
          status: "accepted",
          $or: [
            { sender: userId },
            { receiver: userId },
          ],
        }).select("sender receiver");

        const online = connections
          .map((connection) => {
            const sender = String(
              connection.sender
            );

            return sender === userId
              ? String(connection.receiver)
              : sender;
          })
          .filter((id) => onlineUsers.has(id));

        socket.emit(
          "chat:presence:list",
          [...new Set(online)]
        );
      } catch (error) {
        console.error(
          "Presence list:",
          error
        );
      }
    });

    // Typing indicator
    socket.on(
      "chat:typing",
      async (payload = {}) => {
        const receiverId = payload.receiverId;

        if (!validId(receiverId)) {
          return;
        }

        try {
          if (
            !(await canChat(
              userId,
              receiverId
            ))
          ) {
            return;
          }

          io.to(`user:${receiverId}`).emit(
            "chat:typing",
            {
              senderId: userId,
              typing: payload.typing === true,
            }
          );
        } catch (error) {
          console.error(
            "Typing indicator:",
            error
          );
        }
      }
    );

    socket.on("disconnect", () => {
      const count =
        onlineUsers.get(userId) || 1;

      if (count <= 1) {
        onlineUsers.delete(userId);

        notifyConnections(false);
      } else {
        onlineUsers.set(
          userId,
          count - 1
        );
      }
    });
  });
}

module.exports = setupChatSocket;
