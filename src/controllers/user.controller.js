import ApiError from "../utils/apiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { loginValidation, registerValidation } from "../utils/validators.js";
import { query } from "../db/index.js";
import { hashPassword, comparePassword } from "../utils/bcrypt.js";
import ApiResponse from "../utils/apiResponse.js";
import jwt from "jsonwebtoken"


const generateJWTToken = (id, username) => {
    return jwt.sign(
        { id, username },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
    )
}

export const registerUser = asyncHandler(async (req, res) => {
    const { message, errors } = registerValidation(req.body)

    if (message) {
        throw new ApiError(message, 400, errors)
    }

    const { username, fullName, password, email } = req.body


    const userExistsQuery = await query(
        `
            SELECT * FROM users
            WHERE username = $1 OR email = $2
            `, [username, email]
    )

    if (userExistsQuery.rows.length > 0) {
        throw new ApiError("Username or Email already exists", 400)
    }

    try {
        const hashedPassword = await hashPassword(password)
        const result = await query(
            `
            INSERT INTO users (username, email, fullName, password_hash)
            VALUES ($1, $2, $3, $4)
            RETURNING *;
            `, [username, email, fullName, hashedPassword]
        )
        const user = result.rows[0]

        return res.status(201).json(
            new ApiResponse(201, "User registered successfully", user)
        )

    } catch (error) {
        console.log(error)
        throw new ApiError("Error registering user", 500)
    }
})

export const loginUser = asyncHandler(async (req, res) => {
    const { errors, message } = loginValidation(req.body)

    if (message) {
        throw new ApiError(message, 400, errors)
    }

    const { username, email, password } = req.body

    if (!username && !email) {
        throw new ApiError("Please provide credentials", 400)
    }

    const queryText = `
        SELECT * FROM users
        WHERE username = $1 OR email = $2
        `

    const result = await query(queryText, [username, email])

    const user = result.rows[0]

    if (!user) {
        throw new ApiError("Invalid credentials", 401)
    }

    const passwordCheck = await comparePassword(password, user.password_hash)

    if (!passwordCheck) {
        throw new ApiError("Invalid credentials", 401)
    }

    const token = generateJWTToken(user.id, user.username)

    return res.status(200).json(
        new ApiResponse(200, "User logged in successfully", {
            token,
            user
        })
    )
})