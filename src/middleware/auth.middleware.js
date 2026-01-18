import { query } from "../db/index.js";
import ApiError from "../utils/apiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken"

export const authenticateUser = asyncHandler(async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new ApiError("Unauthorized to access this route", 401)
    }

    const token = authHeader.split(" ")[1];

    try {
        const decodedToken = jwt.verify(token, process.env.JWT_SECRET)

        if (!decodedToken) {
            throw new ApiError("Unauthorized to access this route", 401)
        }

        const queryText =
        `
            SELECT * FROM users
            WHERE id = $1 AND username = $2
        `
        const result = await query(queryText, [decodedToken.id, decodedToken.username])
        const user = result.rows[0]

        if (!user) {
            throw new ApiError("Unauthorized to access this route", 401)
        }

        req.user = user
        next()
    } catch (error) {
        console.log(error)
        throw new ApiError("Unauthorized to access this route", 401)
    }
})