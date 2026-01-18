import { Router } from "express"
import { registerUser, loginUser } from "../controllers/user.controller.js"
import { authenticateUser } from "../middleware/auth.middleware.js"
import ApiResponse from "../utils/apiResponse.js"

const router = Router()

router.route("/register").post(registerUser)
router.route("/login").post(loginUser)
router.route("/").get(authenticateUser, (req, res) => {
    const user = req.user
    return res.status(200).json(
        new ApiResponse(200, "User information fetched successfully", user)
    )
})

export default router