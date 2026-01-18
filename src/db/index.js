import { Pool } from "pg"
import dotenv from "dotenv"
dotenv.config()

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
})


export const query = async (queryText, params) => {
    try {
        const result = await pool.query(queryText, params)
        return result
    } catch (error) {
        console.error("Database query error:", error)
        throw error
    }
}

export default pool