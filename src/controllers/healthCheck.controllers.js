
import { ApiResponse } from "../utils/Api.Response.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const healthcheck = asyncHandler(async (req, res) => {
    return res.status(200).json(
        new ApiResponse(
            200,
            {
                status: "OK"
            },
            "Server is healthy and running successfully"
        )
    );
});

export {
    healthcheck
};
