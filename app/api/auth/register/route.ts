import { generateToken, hashPassword } from "@/lib/auth"
import { getDatabase } from "@/lib/db"
import type { User } from "@/lib/types"
import { ObjectId } from "mongodb"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  try {
    const { email, password, name, role } = await req.json()

    if (!email || !password || !name || !role) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const db = await getDatabase()
  type UserDoc = Omit<User, "_id"> & { _id?: ObjectId }
  const usersCollection = db.collection<UserDoc>("users")

    // Check if user exists
    const existingUser = await usersCollection.findOne({ email })
    if (existingUser) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 })
    }

    // Hash password
    const hashedPassword = await hashPassword(password)

    // Create user
    const user: User = {
      email,
      password: hashedPassword,
      name,
      role: role as "student" | "instructor",
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    // Prepare Mongo doc and insert
  const { _id: _ignored, ...userWithoutId } = user
  const mongoUser: UserDoc = { ...userWithoutId }
    const result = await usersCollection.insertOne(mongoUser)
    const stringId = result.insertedId.toString()

    const token = generateToken({ _id: stringId, email: user.email, role: user.role })

    return NextResponse.json({
      token,
      user: {
        id: stringId,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    })
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
