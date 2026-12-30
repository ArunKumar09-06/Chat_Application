const Conversation = require("../models/Conversation");
const Message = require("../models/Message");

async function createMessage({ conversationId, senderId, text, clientMessageId }) {
  const messageFilter = clientMessageId
    ? { sender: senderId, conversation: conversationId, clientMessageId }
    : null;
  let message = messageFilter
    ? await Message.findOne(messageFilter)
    : null;

  if (!message) {
    try {
      message = await Message.create({
        conversation: conversationId,
        sender: senderId,
        text,
        ...(clientMessageId ? { clientMessageId } : {}),
      });
      await Conversation.updateOne(
        { _id: conversationId },
        { $set: { updatedAt: new Date() } },
      );
    } catch (error) {
      if (error.code !== 11000 || !messageFilter) {
        throw error;
      }
      message = await Message.findOne(messageFilter);
      if (!message) {
        throw error;
      }
    }
  }

  await message.populate("sender", "name email profilePicture");
  return message;
}

module.exports = { createMessage };
