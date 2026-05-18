import express from "express";
import { generateLeads } from "../controllers/TestController.js";

const router = express.Router();

router.post("/generate", generateLeads);

export default router;