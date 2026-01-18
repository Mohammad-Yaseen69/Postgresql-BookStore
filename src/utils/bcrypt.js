import bcrypt from "bcrypt"

export const hashPassword = (password) => {
    const saltRounds = 10
    return bcrypt.hash(password, saltRounds)
}

export const comparePassword = (password, hashPassword) => {
    try {
        return bcrypt.compare(password, hashPassword)
    } catch (error) {
        console.error("Error comparing passwords:", error)
    }
}