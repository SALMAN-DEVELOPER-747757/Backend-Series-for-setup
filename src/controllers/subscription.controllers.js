
import { isValidObjectId } from "mongoose";

import { User } from "../models/user.model.js";
import { Subscription } from "../models/subscription.model.js";

import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";


// 1. Toggle Subscription
const toggleSubscription = asyncHandler(async (req, res) => {
    const { channelId } = req.params;
    const subscriberId = req.user._id;

    // Validate channel ID
    if (!isValidObjectId(channelId)) {
        throw new ApiError(400, "Invalid channel ID");
    }

    // Prevent subscribing to own channel
    if (channelId === subscriberId.toString()) {
        throw new ApiError(400, "You cannot subscribe to your own channel");
    }

    // Check if channel exists
    const channel = await User.findById(channelId);

    if (!channel) {
        throw new ApiError(404, "Channel not found");
    }

    // Check existing subscription
    const existingSubscription = await Subscription.findOne({
        subscriber: subscriberId,
        channel: channelId
    });

    // If already subscribed, unsubscribe
    if (existingSubscription) {
        await Subscription.findByIdAndDelete(existingSubscription._id);

        return res.status(200).json(
            new ApiResponse(
                200,
                { isSubscribed: false },
                "Channel unsubscribed successfully"
            )
        );
    }

    // Otherwise create subscription
    await Subscription.create({
        subscriber: subscriberId,
        channel: channelId
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            { isSubscribed: true },
            "Channel subscribed successfully"
        )
    );
});


// 2. Get Subscribers Of A Channel
const getUserChannelSubscribers = asyncHandler(async (req, res) => {
    const { channelId } = req.params;

    if (!isValidObjectId(channelId)) {
        throw new ApiError(400, "Invalid channel ID");
    }

    // Check channel exists
    const channel = await User.findById(channelId);

    if (!channel) {
        throw new ApiError(404, "Channel not found");
    }

    // Get subscribers
    const subscribers = await Subscription.find({
        channel: channelId
    })
        .populate("subscriber", "username fullName avatar")
        .sort({ createdAt: -1 });

    const totalSubscribers = await Subscription.countDocuments({
        channel: channelId
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                subscribers,
                totalSubscribers
            },
            "Channel subscribers fetched successfully"
        )
    );
});


// 3. Get Channels Subscribed By A User
const getSubscribedChannels = asyncHandler(async (req, res) => {
    const { subscriberId } = req.params;

    if (!isValidObjectId(subscriberId)) {
        throw new ApiError(400, "Invalid subscriber ID");
    }

    // Check user exists
    const user = await User.findById(subscriberId);

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    // Get subscribed channels
    const subscribedChannels = await Subscription.find({
        subscriber: subscriberId
    })
        .populate("channel", "username fullName avatar")
        .sort({ createdAt: -1 });

    const totalSubscriptions = await Subscription.countDocuments({
        subscriber: subscriberId
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                subscribedChannels,
                totalSubscriptions
            },
            "Subscribed channels fetched successfully"
        )
    );
});


export {
    toggleSubscription,
    getUserChannelSubscribers,
    getSubscribedChannels
};
