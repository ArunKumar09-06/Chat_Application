const express = require("express");
const cors = require("cors");
const cookieparser = require("cookie-parser");
const authRoutes = require("./routes/auth.routes");
const conversationRoutes = require("./routes/conversation.route");
const messageRoutes = require("./routes/message.route");
const path = require("path");
const { isAllowedOrigin } = require("./config/origins");

const app = express();

app.use(express.static(path.join(__dirname, "../public")));
app.use(express.json());
app.set("trust proxy", 1);
app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed"));
    },
    credentials: true,
  }),
);
app.use(cookieparser());
app.use(express.urlencoded({ extended: true }));
app.use("/api/auth", authRoutes);
app.use("/api/conversation", conversationRoutes);
app.use("/api/messages", messageRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "Real-time messaging app",
  });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error.name === "MulterError") {
    const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    return res.status(status).json({ message: error.message });
  }

  if (
    error.message === "Origin not allowed"
  ) {
    return res.status(403).json({ message: error.message });
  }

  if (error.message === "Only JPEG, PNG and WEBP images are allowed") {
    return res.status(400).json({ message: error.message });
  }

  console.error("Unhandled request error:", error);
  return res.status(500).json({ message: "Internal server error" });
});

module.exports = app;
