
import mongoose, { isValidObjectId } from "mongoose";

import { Video } from "../models/video.model.js";
import { Subscription } from "../models/subscription.model.js";
import { Like } from "../models/like.model.js";

import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";


// 1. Get Channel Statistics
const getChannelStats = asyncHandler(async (req, res) => {
    const channelId = req.user._id;

    const stats = await Video.aggregate([
        {
            $match: {
                owner: new mongoose.Types.ObjectId(channelId)
            }
        },
        {
            $lookup: {
                from: "likes",
                localField: "_id",
                foreignField: "video",
                as: "videoLikes"
            }
        },
        {
            $group: {
                _id: null,
                totalVideos: { $sum: 1 },
                totalViews: { $sum: "$views" },
                totalLikes: { $sum: { $size: "$videoLikes" } }
            }
        }
    ]);

    const subscriberCount = await Subscription.countDocuments({
        channel: channelId
    });

    const totalVideos = stats[0]?.totalVideos || 0;
    const totalViews = stats[0]?.totalViews || 0;
    const totalLikes = stats[0]?.totalLikes || 0;

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                totalVideos,
                totalViews,
                totalSubscribers: subscriberCount,
                totalLikes
            },
            "Channel statistics fetched successfully"
        )
    );
});


// 2. Get All Channel Videos
const getChannelVideos = asyncHandler(async (req, res) => {
    const channelId = req.user._id;

    const {
        page = 1,
        limit = 10,
        sortBy = "createdAt",
        sortType = "desc"
    } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
        !Number.isInteger(pageNumber) ||
        !Number.isInteger(limitNumber) ||
        pageNumber < 1 ||
        limitNumber < 1 ||
        limitNumber > 100
    ) {
        throw new ApiError(400, "Invalid pagination values");
    }

    const allowedSortFields = [
        "createdAt",
        "views",
        "title"
    ];

    if (!allowedSortFields.includes(sortBy)) {
        throw new ApiError(400, "Invalid sort field");
    }

    const sortOrder = sortType === "asc" ? 1 : -1;

    const videos = await Video.find({
        owner: channelId
    })
        .sort({ [sortBy]: sortOrder })
        .skip((pageNumber - 1) * limitNumber)
        .limit(limitNumber);

    const totalVideos = await Video.countDocuments({
        owner: channelId
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                videos,
                totalVideos,
                currentPage: pageNumber,
                totalPages: Math.ceil(totalVideos / limitNumber)
            },
            "Channel videos fetched successfully"
        )
    );
});


export {
    getChannelStats,
    getChannelVideos
};
