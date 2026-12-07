
import { Router } from "express";

import {
    createPlaylist,
    getUserPlaylists,
    getPlaylistById,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    deletePlaylist,
    updatePlaylist
} from "../controllers/playlist.controllers.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// All playlist routes require authentication
router.use(verifyJWT);

// Create playlist
router.route("/")
    .post(createPlaylist);

// Get playlists of a user
router.route("/user/:userId")
    .get(getUserPlaylists);

// Add video to playlist
router.route("/add/:playlistId/:videoId")
    .patch(addVideoToPlaylist);

// Remove video from playlist
router.route("/remove/:playlistId/:videoId")
    .patch(removeVideoFromPlaylist);

// Get, update and delete playlist
router.route("/:playlistId")
    .get(getPlaylistById)
    .patch(updatePlaylist)
    .delete(deletePlaylist);

export default router;
