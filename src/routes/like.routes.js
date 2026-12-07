
import { Router } from "express";

import {
    toggleVideoLike,
    toggleCommentLike,
    toggleTweetLike,
    getLikedVideos
} from "../controllers/like.controllers.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// All like routes require authentication
router.use(verifyJWT);

// Toggle video like
router.route("/toggle/v/:videoId")
    .post(toggleVideoLike);

// Toggle comment like
router.route("/toggle/c/:commentId")
    .post(toggleCommentLike);

// Toggle tweet like
router.route("/toggle/t/:tweetId")
    .post(toggleTweetLike);

// Get liked videos
router.route("/videos")
    .get(getLikedVideos);

export default router;
