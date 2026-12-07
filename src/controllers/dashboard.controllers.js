
import { Video } from "../models/video.model.js";
import { Subscription } from "../models/subscription.model.js";
import { Like } from "../models/like.model.js";

import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";


// 1. Get Channel Stats
const getChannelStats = asyncHandler(async (req, res) => {

    const channelId = req.user._id;

    // Get video statistics and total video likes
    const videoStats = await Video.aggregate([
        {
            $match: {
                owner: channelId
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

                totalVideos: {
                    $sum: 1
                },

                totalViews: {
                    $sum: "$views"
                },

                totalLikes: {
                    $sum: {
                        $size: "$videoLikes"
                    }
                }
            }
        }
    ]);

    // Get total subscribers
    const totalSubscribers = await Subscription.countDocuments({
        channel: channelId
    });

    // Default values when channel has no videos
    const stats = videoStats[0] || {
        totalVideos: 0,
        totalViews: 0,
        totalLikes: 0
    };

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                totalVideos: stats.totalVideos,
                totalViews: stats.totalViews,
                totalLikes: stats.totalLikes,
                totalSubscribers
            },
            "Channel statistics fetched successfully"
        )
    );
});


// 2. Get Channel Videos
const getChannelVideos = asyncHandler(async (req, res) => {

    const channelId = req.user._id;

    const {
        page = 1,
        limit = 10,
        sortBy = "createdAt",
        sortType = "desc"
    } = req.query;

    // Validate pagination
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

    // Allow only approved sorting fields
    const allowedSortFields = [
        "createdAt",
        "views",
        "title"
    ];

    if (!allowedSortFields.includes(sortBy)) {
        throw new ApiError(400, "Invalid sort field");
    }

    const sortDirection = sortType === "asc" ? 1 : -1;

    // Get videos uploaded by logged-in channel
    const videos = await Video.find({
        owner: channelId
    })
        .populate("owner", "username fullName avatar")
        .sort({
            [sortBy]: sortDirection
        })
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
