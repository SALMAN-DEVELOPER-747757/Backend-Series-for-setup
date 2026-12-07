
import { Router } from "express";

import {
    toggleSubscription,
    getUserChannelSubscribers,
    getSubscribedChannels
} from "../controllers/subscription.controllers.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// All subscription routes require authentication
router.use(verifyJWT);

// Subscribe or unsubscribe
router.route("/c/:channelId")
    .post(toggleSubscription);

// Get channel subscribers
router.route("/c/:channelId")
    .get(getUserChannelSubscribers);

// Get channels subscribed by a user
router.route("/u/:subscriberId")
    .get(getSubscribedChannels);

export default router;
