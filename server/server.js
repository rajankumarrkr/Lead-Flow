import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./src/config/db.js";

import leadRoutes from "./src/routes/leadRoutes.js";
import providerRoutes from "./src/routes/providerRoutes.js";
import webhookRoutes from "./src/routes/webhookRoutes.js";
import testRoutes from "./src/routes/testRoutes.js";

dotenv.config();
connectDB();

const app = express();
const server = createServer(app);

export const io = new Server(server, {
  cors: { origin: "*" }
});

app.use(cors());
app.use(express.json());

app.use("/api/leads", leadRoutes);
app.use("/api/providers", providerRoutes);
app.use("/api/webhook", webhookRoutes);
app.use("/api/test", testRoutes);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});