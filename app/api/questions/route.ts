import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/db"
import { verifyToken } from "@/lib/auth"

// GET questions by topic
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
    const difficulty = searchParams.get("difficulty")

    const db = await getDatabase()
    const questionsCollection = db.collection("questions")

    const query: any = {}
    if (topic) query.topic = topic
    if (difficulty) query.difficulty = difficulty

    const questions = await questionsCollection.find(query).toArray()

    return NextResponse.json({ questions })
  } catch (error) {
    console.error("Get questions error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST create question (instructor only)
export async function POST(req: NextRequest) {
  try {
    const token = req.headers.get("authorization")?.split(" ")[1]
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const session = verifyToken(token)
    if (!session) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const { topic, difficulty, question, options, correctAnswer, explanation } = await req.json()

    if (!topic || !difficulty || !question || !options || correctAnswer === undefined) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const db = await getDatabase()
    const questionsCollection = db.collection("questions")

    const newQuestion = {
      topic,
      difficulty,
      question,
      options,
      correctAnswer,
      explanation: explanation || "",
      createdBy: session.userId,
      createdAt: new Date(),
    }

    const result = await questionsCollection.insertOne(newQuestion)

    return NextResponse.json({
      id: result.insertedId.toString(),
      ...newQuestion,
    })
  } catch (error) {
    console.error("Create question error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
