require("dotenv").config();

const express = require("express");
const connectDB = require("./config/database");
const app = express();
const cookieParser = require("cookie-parser");
const cors = require("cors");
const http = require("http");

const port = Number(process.env.PORT || 3011);
const frontendOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:5173";

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET must be set in the environment");
}

app.use(
  cors({
    origin: frontendOrigin,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

const authRouter = require("./routes/auth");
const profileRouter = require("./routes/profile");
const requestRouter = require("./routes/request");
const userRouter = require("./routes/user");
const paymentRouter = require("./routes/payment");
const initializeSocket = require("./utils/socket");
const chatRouter = require("./routes/chat");

app.use("/", authRouter);
app.use("/", profileRouter);
app.use("/", requestRouter);
app.use("/", userRouter);
app.use("/", paymentRouter);
app.use("/", chatRouter);

const server = http.createServer(app);
initializeSocket(server, frontendOrigin);

connectDB()
  .then(() => {
    console.log("Database connection established...");
    server.listen(port, () => {
      console.log(`Server is successfully listening on port ${port}...`);
      require("./utils/cronjob");
    });
  })
  .catch((err) => {
    console.error(
      "Database cannot be connected:",
      err.message.replaceAll(process.env.DB_CONNECTION_SECRET || "\0", "[redacted]")
    );
    process.exitCode = 1;
  });
