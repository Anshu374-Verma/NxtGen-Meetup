
const express = require("express");
const router = express.Router();

const authMiddleware = require(
  "../middleware/authMiddleware"
);

const {
  getChatUsers,
  getMessages,
  sendMessage,
  markMessagesRead,
} = require("../controllers/chatController");

router.use(authMiddleware);

router.get("/users", getChatUsers);

router.get("/:userId/messages", getMessages);

router.post("/:userId/messages", sendMessage);

router.patch("/:userId/read", markMessagesRead);

module.exports = router;
