
import { Router } from "express";

import {
    getVideoComments,
    addComment,
    updateComment,
    deleteComment
} from "../controllers/comment.controllers.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Get comments for a video
router.route("/:videoId")
    .get(getVideoComments)
    .post(verifyJWT, addComment);

// Update comment
router.route("/c/:commentId")
    .patch(verifyJWT, updateComment);

// Delete comment
router.route("/c/:commentId")
    .delete(verifyJWT, deleteComment);

export default router;
