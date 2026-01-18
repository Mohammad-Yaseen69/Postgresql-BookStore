import { query } from "../db/index.js";
import ApiError from "../utils/apiError.js";
import ApiResponse from "../utils/apiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { createBookValidation, editBookValidation } from "../utils/validators.js";

export const createBook = asyncHandler(async (req, res) => {
    const { message, errors } = createBookValidation(req.body)

    if (message) {
        throw new ApiError(message, 400, errors)
    }


    const { title, book_description, published_date, author } = req.body


    try {
        const userId = req.user.id


        const queryText = `
        INSERT INTO books (title, book_description, author, published_date, user_id)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *;
        `

        const result = await query(queryText, [title, book_description, author, published_date, userId])
        const book = result.rows[0]

        if (!book) {
            throw new ApiError("Error creating book", 500)
        }

        return res.status(201).json(
            new ApiResponse(201, "Book created successfully", book)
        )
    } catch (error) {
        console.log(error)
        throw new ApiError("Error creating book", 500)
    }
})

export const getBooks = asyncHandler(async (req, res) => {
    const limit = req.params.limit
    const page = req.params.page
    const offset = (page - 1) * limit

    const {
        query: search = "",
        sortBy = "created_at",
        order = "desc",
        userId
    } = req.query


    const sortFields = ["published_date", "created_at"]

    const safeOrder = order === "desc" ? order : "asc"
    const safeSortBy = sortFields.includes(sortBy) ? sortBy : "created_at"

    const queryText = `
        SELECT * FROM books_with_user_info
        WHERE (title ILIKE $1 OR author ILIKE $1)
        ${userId ? "AND uploaded_by->>'id' = $4" : ""}
        ORDER BY ${safeSortBy} ${safeOrder}
        LIMIT $2 OFFSET $3
    `

    const countQuery = `
        SELECT COUNT(*) FROM BOOKS
        WHERE (title ILIKE $1 OR author ILIKE $1)
        ${userId ? "AND user_id = $2" : ""}
        `

    const queryParams = userId ? [`%${search}%`, limit, offset, userId] : [`%${search}%`, limit, offset]
    const countParams = userId ? [`%${search}%`, userId] : [`%${search}%`]

    const [booksResult, countsResult] = await Promise.all([
        query(queryText, queryParams),
        query(countQuery, countParams)
    ])

    const books = booksResult.rows
    const totalItems = Number(countsResult.rows[0].count)
    const totalPages = Math.ceil(totalItems / limit)

    return res.status(200).json(
        new ApiResponse(200, "Books fetched successfully", {
            books,
            pagination: {
                totalItems,
                totalPages,
                currentPage: Number(page)
            }
        })
    )
})

export const deleteBook = asyncHandler(async (req, res) => {
    const bookId = req.params.id
    const userId = req.user.id

    const result = await query(`SELECT * FROM books WHERE id = $1;`, [bookId])

    const book = result.rows[0]

    if (!book) {
        throw new ApiError("Book not found", 404)
    }

    if (book.user_id !== userId) {
        throw new ApiError("Unauthorized to delete this book", 403)
    }

    await query(`DELETE FROM books WHERE id = $1 AND user_id = $2`, [bookId, userId])

    return res.status(200).json(
        new ApiResponse(200, "Book deleted successfully", null)
    )
})

export const editBook = asyncHandler(async (req, res) => {
    const bookId = req.params.id
    const userId = req.user.id

    const result = await query(`SELECT * FROM books WHERE id = $1;`, [bookId])

    const book = result.rows[0]

    if (!book) {
        throw new ApiError("Book not found", 404)
    }

    if (book.user_id !== userId) {
        throw new ApiError("Unauthorized to delete this book", 403)
    }


    const { message, errors } = editBookValidation(req.body)

    if (message) {
        throw new ApiError(message, 400, errors)
    }


    const { title, book_description, published_date, author } = req.body

    const columns = [];
    const values = [];
    let i = 1;

    if (title) {
        columns.push(`title = $${i++}`);
        values.push(title);
    }
    if (book_description !== undefined) {
        columns.push(`book_description = $${i++}`);
        values.push(book_description);
    }
    if (author) {
        columns.push(`author = $${i++}`);
        values.push(author);
    }
    if (published_date) {
        columns.push(`published_date = $${i++}`);
        values.push(published_date);
    }

    values.push(bookId, userId);
    columns.push(`updated_at = NOW()`);

    const updateQuery =
   `
    UPDATE books
    SET ${columns.join(", ")}
    WHERE id = $${i++} AND user_id = $${i}
    RETURNING *;
   `;

    const updateResult = await query(updateQuery, values);

    const updatedBook = updateResult.rows[0]

    return res.status(200).json(
        new ApiResponse(200, "Book updated successfully", updatedBook)
    )
})