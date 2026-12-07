
import { Router } from "express";

import {
    getAllVideos,
    publishAVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    togglePublishStatus
} from "../controllers/video.controllers.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/multer.middleware.js";

const router = Router();

// Get all published videos
router.route("/").get(getAllVideos);

// Publish a video
router.route("/")
    .post(
        verifyJWT,
        upload.fields([
            { name: "videoFile", maxCount: 1 },
            { name: "thumbnail", maxCount: 1 }
        ]),
        publishAVideo
    );

// Toggle video publish status
router.route("/toggle/publish/:videoId")
    .patch(verifyJWT, togglePublishStatus);

// Get a video by ID
router.route("/:videoId")
    .get(getVideoById);

// Update video
router.route("/:videoId")
    .patch(
        verifyJWT,
        upload.single("thumbnail"),
        updateVideo
    );

// Delete video
router.route("/:videoId")
    .delete(verifyJWT, deleteVideo);

export default router;
