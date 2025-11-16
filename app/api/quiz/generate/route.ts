import { verifyToken } from "@/lib/auth"
import { getDatabase } from "@/lib/db"
import { getNextDifficulty } from "@/lib/mastery-calculator"
import { generateQuestionsFromProvider } from "@/lib/question-provider"
import { ObjectId } from "mongodb"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest) {
  try {
    const token = req.headers.get("authorization")?.split(" ")[1]
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const session = verifyToken(token)
    if (!session || session.userRole !== "student") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { topic, count } = await req.json()
    if (!topic) {
      return NextResponse.json({ error: "Topic required" }, { status: 400 })
    }
    const desiredCount = Math.min(50, Math.max(1, Number(count) || 10))

    const db = await getDatabase()
  const progressCollection = db.collection("student_progress")
  const questionsCollection = db.collection("questions")
  const quizzesCollection = db.collection("quizzes")

    // Get student's progress on this topic
    const progress = await progressCollection.findOne({
      studentId: session.userId,
      topic,
    })

    // Determine difficulty level based on mastery
    const difficulty = progress ? getNextDifficulty(progress.masteryScore) : "easy"

    // Try external provider first (if configured)
    const external = await generateQuestionsFromProvider(topic, difficulty, desiredCount)
    let selectedQuestions: any[] = []

    if (external.length > 0) {
      // Insert generated questions into DB to preserve flow with existing submit route
      const insertDocs = external.map((q) => ({
        ...q,
        createdBy: session.userId || "system",
        createdAt: new Date(),
      }))
      const insertResult = await questionsCollection.insertMany(insertDocs)
      const ids = Object.values(insertResult.insertedIds) as ObjectId[]
      // Re-read inserted docs with _id for uniform shape
      selectedQuestions = insertDocs.map((doc, i) => ({ ...doc, _id: ids[i] }))
    } else {
      // Fetch 10 random questions at this difficulty level from DB
      const questions = await questionsCollection.find({ topic, difficulty }).toArray()
      if (questions.length === 0) {
        return NextResponse.json({ error: "No questions available for this topic/difficulty" }, { status: 404 })
      }
      selectedQuestions = questions.sort(() => Math.random() - 0.5).slice(0, desiredCount)
    }

    // Create quiz record
    const quiz = {
      studentId: session.userId,
      topic,
      questionIds: selectedQuestions.map((q) => q._id.toString()),
      difficulty,
      startedAt: new Date(),
      completedAt: null,
      score: null,
      isComplete: false,
      currentQuestionIndex: 0,
      responses: [] as any[],
    }

    const result = await quizzesCollection.insertOne(quiz)

    return NextResponse.json({
      quizId: result.insertedId.toString(),
      difficulty,
      totalQuestions: selectedQuestions.length,
      questions: selectedQuestions.map((q) => ({
        id: q._id.toString(),
        question: q.question,
        options: q.options,
        difficulty: q.difficulty,
      })),
    })
  } catch (error) {
    console.error("Generate quiz error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
