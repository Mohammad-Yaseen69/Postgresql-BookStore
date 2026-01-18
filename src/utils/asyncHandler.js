const asyncHandler = (fn) => async (req, res, next) => {
    try {
        await fn(req, res, next)
    } catch (error) {
        console.log(error)
        return res.status(error.isApiError ? error.statusCode : 500).json({
            success: false,
            message: error.isApiError ? error.message : "We are unable to process your request at the moment",
        })
    }
}


export default asyncHandler