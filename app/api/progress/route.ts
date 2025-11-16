import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/db"
import { verifyToken } from "@/lib/auth"

export async function GET(req: NextRequest) {
  try {
    const token = req.headers.get("authorization")?.split(" ")[1]
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const session = verifyToken(token)
    if (!session) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const topic = searchParams.get("topic")

    const db = await getDatabase()
    const progressCollection = db.collection("student_progress")

    const query: any = { studentId: session.userId }
    if (topic) query.topic = topic

    const progress = await progressCollection.find(query).toArray()

    return NextResponse.json({ progress })
  } catch (error) {
    console.error("Get progress error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
