import dotenv from "dotenv"
dotenv.config()
import express from "express"
import router from "./routes/index.route.js"


const app = express()
const PORT = process.env.PORT || 8000

app.use(express.json())


app.use("/api", router)

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
})