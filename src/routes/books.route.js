import { Router } from "express"
import { createBook, getBooks, deleteBook, editBook } from "../controllers/book.controller.js"
import { authenticateUser } from "../middleware/auth.middleware.js"

const router = Router()

router.route("/get-books-list/:page/:limit").get(getBooks)
router.route("/create-book").post(authenticateUser, createBook)
router.route("/delete-book/:id").delete(authenticateUser, deleteBook)
router.route("/edit-book/:id").put(authenticateUser, editBook)

export default router