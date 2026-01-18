import { Router } from "express"
import userRoutes from "./users.route.js"
import bookRoutes from "./books.route.js"

const router = Router()

router.use("/user", userRoutes)
router.use("/book", bookRoutes)

export default router