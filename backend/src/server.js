require("dotenv").config();

const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const Conversation = require("./models/Conversation.js");
const Message = require("./models/Message.js");
const connectDB = require("./config/db.js");
const { getAllowedOrigins, isAllowedOrigin } = require("./config/origins.js");
const app = require("./app");
const { createMessage } = require("./services/messages.js");

const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET must be configured");
}
if (!process.env.MONGO_URL) {
  throw new Error("MONGO_URL must be configured");
}
getAllowedOrigins();

const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed"));
    },
    methods: ["GET", "POST"],
    credentials: true,
  },
  allowRequest(request, callback) {
    callback(null, isAllowedOrigin(request.headers.origin));
  },
});

app.set("io", io);

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;

  if (!token) {
    return next(new Error("Unauthorized"));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      audience: "chat-socket",
    });
    if (decoded.tokenUse !== "socket" || !decoded.id) {
      return next(new Error("Unauthorized"));
    }
    socket.user = { id: decoded.id };
    return next();
  } catch {
    return next(new Error("Invalid or expired socket token"));
  }
});

io.on("connection", (socket) => {
  console.log("Socket Connected: ", socket.id, "User: ", socket.user.id);

  socket.on(
    "join-conversation",
    async (conversationId, callback = () => {}) => {
      const respond = typeof callback === "function" ? callback : () => {};
      try {
        if (!mongoose.isValidObjectId(conversationId)) {
          return respond({
            success: false,
            message: "Invalid conversation Id",
          });
        }

        const conversation = await Conversation.findOne({
          _id: conversationId,
          participants: socket.user.id,
        });

        if (!conversation) {
          return respond({
            success: false,
            message: "You are not allowed to join this conversation",
          });
        }

        socket.join(conversationId);

        console.log(
          `User ${socket.user.id} joined conversation ${conversationId}`,
        );

        return respond({
          success: true,
          message: "Joined conversation successfully",
        });
      } catch {
        return respond({
          success: false,
          message: "Unable to join conversation",
        });
      }
    },
  );

  socket.on(
    "send-message",
    async (payload, callback = () => {}) => {
      const respond = typeof callback === "function" ? callback : () => {};
      try {
        const { conversationId, text, clientMessageId } = payload || {};
        if (!mongoose.isValidObjectId(conversationId)) {
          return respond({
            success: false,
            message: "Invalid conversation ID",
          });
        }

        if (typeof text !== "string" || !text.trim()) {
          return respond({
            success: false,
            message: "Message cannot be empty",
          });
        }

        if (
          clientMessageId !== undefined &&
          (typeof clientMessageId !== "string" ||
            !clientMessageId.trim() ||
            clientMessageId.length > 100)
        ) {
          return respond({
            success: false,
            message: "Invalid client message ID",
          });
        }

        const conversation = await Conversation.findOne({
          _id: conversationId,
          participants: socket.user.id,
        });

        if (!conversation) {
          return respond({
            success: false,
            message:
              "You are not allowed to send messages in this conversation",
          });
        }

        const message = await createMessage({
          conversationId,
          senderId: socket.user.id,
          text: text.trim(),
          clientMessageId: clientMessageId?.trim(),
        });
        io.to(conversationId).emit("new-message", message);

        return respond({
          success: true,
          message: "Message sent successfully",
        });
      } catch (error) {
        console.error("Send Message Error:", error);
        return respond({
          success: false,
          message: "Unable to send message",
        });
      }
    },
  );

  socket.on("disconnect", () => {
    console.log("Socket Disconnected: ", socket.id, "User:", socket.user.id);
  });
});

const StartServer = async () => {
  try {
    await connectDB();
    await Message.init();

    httpServer.listen(PORT, () => {
      console.log(`Server running on ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start the server: ", error);
    process.exitCode = 1;
  }
};

StartServer();
