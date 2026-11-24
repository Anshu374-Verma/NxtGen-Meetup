
const mongoose = require("mongoose");
const Connection = require("../models/Connection");

function validId(id) {
  return mongoose.isValidObjectId(id);
}

async function canChat(userId, otherId) {
  if (!validId(userId) || !validId(otherId)) {
    return false;
  }

  if (String(userId) === String(otherId)) {
    return false;
  }

  const connection = await Connection.findOne({
    status: "accepted",
    $or: [
      {
        sender: userId,
        receiver: otherId,
      },
      {
        sender: otherId,
        receiver: userId,
      },
    ],
  }).select("_id");

  return Boolean(connection);
}

module.exports = {
  canChat,
  validId,
};
