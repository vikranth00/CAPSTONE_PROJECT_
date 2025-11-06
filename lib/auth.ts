import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import type { SessionContext, User } from "./types"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production"

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10)
  return bcrypt.hash(password, salt)
}

export async function comparePasswords(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

// Minimal shape required to issue a token
type TokenUser = Pick<User, "_id" | "email" | "role">

export function generateToken(user: TokenUser): string {
  return jwt.sign(
    {
      userId: user._id,
      email: user.email,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: "7d" },
  )
}

export function verifyToken(token: string): SessionContext | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any
    return {
      userId: decoded.userId,
      userRole: decoded.role,
    }
  } catch {
    return null
  }
}
