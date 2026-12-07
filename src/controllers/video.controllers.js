
import { isValidObjectId } from "mongoose";

import { Video } from "../models/video.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";


// 1. Get All Videos
const getAllVideos = asyncHandler(async (req, res) => {
    const {
        page = 1,
        limit = 10,
        query,
        sortBy = "createdAt",
        sortType = "desc",
        userId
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

    // Validate user ID if provided
    if (userId && !isValidObjectId(userId)) {
        throw new ApiError(400, "Invalid user ID");
    }

    // Allow only approved sorting fields
    const allowedSortFields = ["createdAt", "views", "title"];

    if (!allowedSortFields.includes(sortBy)) {
        throw new ApiError(400, "Invalid sort field");
    }

    const sortDirection = sortType === "asc" ? 1 : -1;

    // Build video filter
    const filter = {
        isPublished: true
    };

    // Search videos by title or description
    if (query && query.trim()) {
        const escapedQuery = query.trim().replace(
            /[.*+?^${}()|[\]\\]/g,
            "\\$&"
        );

        filter.$or = [
            { title: { $regex: escapedQuery, $options: "i" } },
            { description: { $regex: escapedQuery, $options: "i" } }
        ];
    }

    // Filter videos by user
    if (userId) {
        filter.owner = userId;
    }

    const videos = await Video.find(filter)
        .populate("owner", "username fullName avatar")
        .sort({ [sortBy]: sortDirection })
        .skip((pageNumber - 1) * limitNumber)
        .limit(limitNumber);

    const totalVideos = await Video.countDocuments(filter);

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                videos,
                totalVideos,
                currentPage: pageNumber,
                totalPages: Math.ceil(totalVideos / limitNumber)
            },
            "Videos fetched successfully"
        )
    );
});


// 2. Publish A Video
const publishAVideo = asyncHandler(async (req, res) => {
    const { title, description } = req.body;

    if (!title?.trim() || !description?.trim()) {
        throw new ApiError(400, "Title and description are required");
    }

    // Get uploaded files from Multer
    const videoLocalPath = req.files?.videoFile?.[0]?.path;
    const thumbnailLocalPath = req.files?.thumbnail?.[0]?.path;

    if (!videoLocalPath) {
        throw new ApiError(400, "Video file is required");
    }

    if (!thumbnailLocalPath) {
        throw new ApiError(400, "Thumbnail is required");
    }

    // Upload video to Cloudinary
    const uploadedVideo = await uploadOnCloudinary(videoLocalPath);

    if (!uploadedVideo?.url) {
        throw new ApiError(500, "Video upload to Cloudinary failed");
    }

    // Upload thumbnail to Cloudinary
    const uploadedThumbnail = await uploadOnCloudinary(thumbnailLocalPath);

    if (!uploadedThumbnail?.url) {
        throw new ApiError(500, "Thumbnail upload to Cloudinary failed");
    }

    // Create video in MongoDB
    const video = await Video.create({
        title: title.trim(),
        description: description.trim(),
        videoFile: uploadedVideo.url,
        thumbnail: uploadedThumbnail.url,
        duration: uploadedVideo.duration || 0,
        owner: req.user._id
    });

    const publishedVideo = await Video.findById(video._id)
        .populate("owner", "username fullName avatar");

    return res.status(201).json(
        new ApiResponse(
            201,
            publishedVideo,
            "Video published successfully"
        )
    );
});


// 3. Get Video By ID
const getVideoById = asyncHandler(async (req, res) => {
    const { videoId } = req.params;

    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid video ID");
    }

    // Find video and increase its views by one
    const video = await Video.findByIdAndUpdate(
        videoId,
        {
            $inc: { views: 1 }
        },
        {
            new: true
        }
    ).populate("owner", "username fullName avatar");

    if (!video) {
        throw new ApiError(404, "Video not found");
    }

    return res.status(200).json(
        new ApiResponse(
            200,
            video,
            "Video fetched successfully"
        )
    );
});


// 4. Update Video
const updateVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params;
    const { title, description } = req.body;

    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid video ID");
    }

    if (
        (title !== undefined && !title.trim()) ||
        (description !== undefined && !description.trim())
    ) {
        throw new ApiError(400, "Title and description cannot be empty");
    }

    const video = await Video.findById(videoId);

    if (!video) {
        throw new ApiError(404, "Video not found");
    }

    // Check video ownership
    if (video.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(
            403,
            "You are not authorized to update this video"
        );
    }

    // Update title and description
    if (title !== undefined) {
        video.title = title.trim();
    }

    if (description !== undefined) {
        video.description = description.trim();
    }

    // Upload new thumbnail if provided
    const thumbnailLocalPath =
        req.file?.path ||
        req.files?.thumbnail?.[0]?.path;

    if (thumbnailLocalPath) {
        const uploadedThumbnail =
            await uploadOnCloudinary(thumbnailLocalPath);

        if (!uploadedThumbnail?.url) {
            throw new ApiError(500, "Thumbnail upload failed");
        }

        video.thumbnail = uploadedThumbnail.url;
    }

    await video.save();

    const updatedVideo = await Video.findById(videoId)
        .populate("owner", "username fullName avatar");

    return res.status(200).json(
        new ApiResponse(
            200,
            updatedVideo,
            "Video updated successfully"
        )
    );
});


// 5. Delete Video
const deleteVideo = asyncHandler(async (req, res) => {
    const { videoId } = req.params;

    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid video ID");
    }

    const video = await Video.findById(videoId);

    if (!video) {
        throw new ApiError(404, "Video not found");
    }

    // Check video ownership
    if (video.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(
            403,
            "You are not authorized to delete this video"
        );
    }

    await Video.findByIdAndDelete(videoId);

    return res.status(200).json(
        new ApiResponse(
            200,
            {},
            "Video deleted successfully"
        )
    );
});


// 6. Toggle Publish Status
const togglePublishStatus = asyncHandler(async (req, res) => {
    const { videoId } = req.params;

    if (!isValidObjectId(videoId)) {
        throw new ApiError(400, "Invalid video ID");
    }

    const video = await Video.findById(videoId);

    if (!video) {
        throw new ApiError(404, "Video not found");
    }

    // Check video ownership
    if (video.owner.toString() !== req.user._id.toString()) {
        throw new ApiError(
            403,
            "You are not authorized to change this video's status"
        );
    }

    video.isPublished = !video.isPublished;

    await video.save();

    return res.status(200).json(
        new ApiResponse(
            200,
            {
                videoId: video._id,
                isPublished: video.isPublished
            },
            video.isPublished
                ? "Video published successfully"
                : "Video unpublished successfully"
        )
    );
});


export {
    getAllVideos,
    publishAVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    togglePublishStatus
};
