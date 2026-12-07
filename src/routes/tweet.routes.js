
import { Router } from "express";

import {
    createTweet,
    getUserTweets,
    updateTweet,
    deleteTweet
} from "../controllers/tweet.controllers.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

// Create tweet
router.route("/")
    .post(createTweet);

// Get tweets of a user
router.route("/user/:userId")
    .get(getUserTweets);

// Update tweet
router.route("/:tweetId")
    .patch(updateTweet);

// Delete tweet
router.route("/:tweetId")
    .delete(deleteTweet);

export default router;
