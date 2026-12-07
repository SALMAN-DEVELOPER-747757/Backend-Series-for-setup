
import { Router } from "express";

import {
    getChannelStats,
    getChannelVideos
} from "../controllers/dashboard.controllers.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Both dashboard routes require authentication
router.use(verifyJWT);

// Get channel statistics
router.route("/stats").get(getChannelStats);

// Get channel videos
router.route("/videos").get(getChannelVideos);

export default router;
