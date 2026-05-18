import express from "express";
import { resetQuota } from "../controllers/WebhookController.js";

const router = express.Router();

router.post("/reset", resetQuota);

export default router;