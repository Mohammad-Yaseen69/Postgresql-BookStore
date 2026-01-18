import joi from "joi"

export const registerValidation = (data) => {
    const schema = joi.object({
        username: joi.string().min(3).max(30).required(),
        fullName: joi.string().required(),
        email: joi.string().max(100).email().required(),
        password: joi.string().min(8).required()
    })

    const { error } = schema.validate(data)

    if (error) {
        return {
            message: error.details.map(err => err.message.replace(/["]/g, '')).join(', '),
            errors: error.details.map((err) => err.message)
        }
    } else {
        return {
            message: null,
            errors: []
        };
    }
}

export const loginValidation = (data) => {
    const schema = joi.object({
        username: joi.string().min(3).max(30).optional(),
        email: joi.string().max(100).email().optional(),
        password: joi.string().min(8).required()
    })

    const { error } = schema.validate(data)

    if (error) {
        return {
            message: error.details.map(err => err.message.replace(/["]/g, '')).join(', '),
            errors: error.details.map((err) => err.message)
        }
    } else {
        return {
            message: null,
            errors: []
        };
    }
}

export const createBookValidation = (data) => {
    const schema = joi.object({
        title: joi.string().max(200).required(),
        author: joi.string().max(100).required(),
        book_description: joi.string().optional(),
        published_date: joi.date().required()
    })

    const { error } = schema.validate(data)

    if (error) {
        return {
            message: error.details.map(err => err.message.replace(/["]/g, '')).join(', '),
            errors: error.details.map((err) => err.message)
        }
    } else {
        return {
            message: null,
            errors: []
        };
    }
}

export const editBookValidation = (data) => {
    const schema = joi.object({
        title: joi.string().max(200).optional(),
        author: joi.string().max(100).optional(),
        book_description: joi.string().optional(),
        published_date: joi.date().optional()
    })

    const { error } = schema.validate(data)

    if (error) {
        return {
            message: error.details.map(err => err.message.replace(/["]/g, '')).join(', '),
            errors: error.details.map((err) => err.message)
        }
    } else {
        return {
            message: null,
            errors: []
        };
    }
}