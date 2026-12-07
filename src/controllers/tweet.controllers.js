
import { isValidObjectId } from "mongoose";

import { Tweet } from "../models/tweet.model.js";
import { User } from "../models/user.model.js";

import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";


// 1. Create Tweet
const createTweet = asyncHandler(async (req, res) => {
    const { content } = req.body;

    // Check content
    if (!content || !content.trim()) {
        throw new ApiError(400, "Tweet content is required");
    }

    // Create tweet
    const tweet = await Tweet.create({
        content: content.trim(),
        owner: req.user._id
    });

    // Get tweet with owner details
    const createdTweet = await Tweet.findById(tweet._id)
        .populate("owner", "username fullName avatar");

    if (!createdTweet) {
        throw new ApiError(500, "Something went wrong while creating tweet");
    }

    return res.status(201).json(
        new ApiResponse(
            201,
            createdTweet,
            "Tweet created successfully"
        )
    );
});


// 2. Get User Tweets
const getUserTweets = asyncHandler(async (req, res) => {
    const { userId } = req.params;

    const { page = 1, limit = 10 } = req.query;

    // Validate user ID
    if (!isValidObjectId(userId)) {
        throw new ApiError(400, "Invalid user ID");
    }

    // Check user exists
    const user = await User.findById(userId);

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.min(100, Math.max(1, Number(limit) || 10));

    // Get user tweets
    const tweets = await Tweet.find({
        owner: userId
    })
        .populate("owner", "username fullName avatar")
        .sort({ createdAt: -1 })
        .skip((pageNumber - 1) * limitNumber)
        .limit(limitNumber);

    // Count total tweets
    const totalTweets = await Tweet.countDocuments({
        owner: userId
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                tweets,
                totalTweets,
                currentPage: pageNumber,
                totalPages: Math.ceil(totalTweets / limitNumber)
            },
            "User tweets fetched successfully"
        )
    );
});


// 3. Update Tweet
const updateTweet = asyncHandler(async (req, res) => {
    const { tweetId } = req.params;
    const { content } = req.body;

    // Validate tweet ID
    if (!isValidObjectId(tweetId)) {
        throw new ApiError(400, "Invalid tweet ID");
    }

    // Validate content
    if (!content || !content.trim()) {
        throw new ApiError(400, "Tweet content is required");
    }

    // Find tweet
    const tweet = await Tweet.findById(tweetId);

    if (!tweet) {
        throw new ApiError(404, "Tweet not found");
    }

    // Check ownership
    if (tweet.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You are not allowed to update this tweet");
    }

    // Update tweet
    tweet.content = content.trim();

    await tweet.save();

    const updatedTweet = await Tweet.findById(tweetId)
        .populate("owner", "username fullName avatar");

    return res.status(200).json(
        new ApiResponse(
            200,
            updatedTweet,
            "Tweet updated successfully"
        )
    );
});


// 4. Delete Tweet
const deleteTweet = asyncHandler(async (req, res) => {
    const { tweetId } = req.params;

    // Validate tweet ID
    if (!isValidObjectId(tweetId)) {
        throw new ApiError(400, "Invalid tweet ID");
    }

    // Find tweet
    const tweet = await Tweet.findById(tweetId);

    if (!tweet) {
        throw new ApiError(404, "Tweet not found");
    }

    // Check ownership
    if (tweet.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You are not allowed to delete this tweet");
    }

    // Delete tweet
    await Tweet.findByIdAndDelete(tweetId);

    return res.status(200).json(
        new ApiResponse(
            200,
            {},
            "Tweet deleted successfully"
        )
    );
});


export {
    createTweet,
    getUserTweets,
    updateTweet,
    deleteTweet
};
