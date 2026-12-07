
import mongoose, { isValidObjectId } from "mongoose";

import { Like } from "../models/like.model.js";
import { Video } from "../models/video.models.js";
import { Comment } from "../models/comment.model.js";
import { Tweet } from "../models/tweet.model.js";

import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/Api.Response.js";
import { asyncHandler } from "../utils/asyncHandler.js";


// 1. Toggle Video Like
const toggleVideoLike = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const userId = req.user._id;

    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid video ID");
    }

    const video = await Video.findById(videoId);

    if (!video) {
        throw new ApiError(404, "Video not found");
    }

    const existingLike = await Like.findOne({
        video: videoId,
        likedBy: userId
    });

    if (existingLike) {
        await Like.findByIdAndDelete(existingLike._id);

        return res.status(200).json(
            new ApiResponse(
                200,
                { isLiked: false },
                "Video unliked successfully"
            )
        );
    }

    await Like.create({
        video: videoId,
        likedBy: userId
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            { isLiked: true },
            "Video liked successfully"
        )
    );
});


// 2. Toggle Comment Like
const toggleCommentLike = asyncHandler(async (req, res) => {
    const { commentId } = req.params;
    const userId = req.user._id;

    if (!isValidObjectId(commentId)) {
        throw new ApiError(400, "Invalid comment ID");
    }

    const comment = await Comment.findById(commentId);

    if (!comment) {
        throw new ApiError(404, "Comment not found");
    }

    const existingLike = await Like.findOne({
        comment: commentId,
        likedBy: userId
    });

    if (existingLike) {
        await Like.findByIdAndDelete(existingLike._id);

        return res.status(200).json(
            new ApiResponse(
                200,
                { isLiked: false },
                "Comment unliked successfully"
            )
        );
    }

    await Like.create({
        comment: commentId,
        likedBy: userId
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            { isLiked: true },
            "Comment liked successfully"
        )
    );
});


// 3. Toggle Tweet Like
const toggleTweetLike = asyncHandler(async (req, res) => {
    const { tweetId } = req.params;
    const userId = req.user._id;

    if (!isValidObjectId(tweetId)) {
        throw new ApiError(400, "Invalid tweet ID");
    }

    const tweet = await Tweet.findById(tweetId);

    if (!tweet) {
        throw new ApiError(404, "Tweet not found");
    }

    const existingLike = await Like.findOne({
        tweet: tweetId,
        likedBy: userId
    });

    if (existingLike) {
        await Like.findByIdAndDelete(existingLike._id);

        return res.status(200).json(
            new ApiResponse(
                200,
                { isLiked: false },
                "Tweet unliked successfully"
            )
        );
    }

    await Like.create({
        tweet: tweetId,
        likedBy: userId
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            { isLiked: true },
            "Tweet liked successfully"
        )
    );
});


// 4. Get All Videos Liked By Current User
const getLikedVideos = asyncHandler(async (req, res) => {
    const userId = req.user._id;

    const {
        page = 1,
        limit = 10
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

    const matchStage = {
        likedBy: new mongoose.Types.ObjectId(userId),
        video: { $ne: null }
    };

    const likedVideos = await Like.aggregate([
        {
            $match: matchStage
        },
        {
            $sort: {
                createdAt: -1
            }
        },
        {
            $lookup: {
                from: "videos",
                localField: "video",
                foreignField: "_id",
                as: "video"
            }
        },
        {
            $unwind: "$video"
        },
        {
            $match: {
                "video.isPublished": true
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "video.owner",
                foreignField: "_id",
                as: "video.owner"
            }
        },
        {
            $unwind: "$video.owner"
        },
        {
            $project: {
                _id: "$video._id",
                title: "$video.title",
                description: "$video.description",
                videoFile: "$video.videoFile",
                thumbnail: "$video.thumbnail",
                duration: "$video.duration",
                views: "$video.views",
                createdAt: "$video.createdAt",
                owner: {
                    _id: "$video.owner._id",
                    username: "$video.owner.username",
                    fullName: "$video.owner.fullName",
                    avatar: "$video.owner.avatar"
                },
                likedAt: "$createdAt"
            }
        },
        {
            $skip: (pageNumber - 1) * limitNumber
        },
        {
            $limit: limitNumber
        }
    ]);

    const totalLikedVideos = await Like.aggregate([
        {
            $match: matchStage
        },
        {
            $lookup: {
                from: "videos",
                localField: "video",
                foreignField: "_id",
                as: "video"
            }
        },
        {
            $unwind: "$video"
        },
        {
            $match: {
                "video.isPublished": true
            }
        },
        {
            $count: "total"
        }
    ]);

    const total = totalLikedVideos[0]?.total || 0;

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                likedVideos,
                totalLikedVideos: total,
                currentPage: pageNumber,
                totalPages: Math.ceil(total / limitNumber)
            },
            "Liked videos fetched successfully"
        )
    );
});


export {
    toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
    getLikedVideos
};
