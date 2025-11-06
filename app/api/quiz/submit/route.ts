import { verifyToken } from "@/lib/auth"
import { getDatabase } from "@/lib/db"
import { calculateMasteryScore, calculateProficiency, calculateStreak } from "@/lib/mastery-calculator"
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

    const { quizId, responses } = await req.json()
    if (!quizId || !responses) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const db = await getDatabase()
    const quizzesCollection = db.collection("quizzes")
    const questionsCollection = db.collection("questions")
    const attemptsCollection = db.collection("quiz_attempts")
    const progressCollection = db.collection("student_progress")

    // Get quiz
    const quiz = await quizzesCollection.findOne({
      _id: new ObjectId(quizId),
      studentId: session.userId,
    })

    if (!quiz) {
      return NextResponse.json({ error: "Quiz not found" }, { status: 404 })
    }

    // Process responses and calculate score
    let correctCount = 0
    const attempts = []
    const startTime = new Date(quiz.startedAt)
    const now = new Date()
    const totalTimeMs = now.getTime() - startTime.getTime()
  const timePerQuestion = responses.length > 0 ? Math.round(totalTimeMs / responses.length) : 0

    for (let i = 0; i < responses.length; i++) {
      const response = responses[i]
      const questionId = quiz.questionIds[i]
      const question = await questionsCollection.findOne({
        _id: new ObjectId(questionId),
      })

      if (!question) {
        // If the question cannot be found, treat as incorrect and continue
        continue
      }

      const isCorrect = response.selectedAnswer === question.correctAnswer
      if (isCorrect) correctCount++

      const attempt = {
        studentId: session.userId,
        questionId: questionId,
        topic: quiz.topic,
        selectedAnswer: response.selectedAnswer,
        isCorrect,
        timeSpentMs: timePerQuestion,
        difficulty: quiz.difficulty,
        timestamp: new Date(startTime.getTime() + i * timePerQuestion),
      }

      attempts.push(attempt)
    }

    // Bulk insert attempts
    await attemptsCollection.insertMany(attempts)

  // Update quiz with completion
    const score = Math.round((correctCount / responses.length) * 100)
    await quizzesCollection.updateOne(
      { _id: new ObjectId(quizId) },
      {
        $set: {
          completedAt: now,
          isComplete: true,
          score,
        },
      },
    )

    // Update student progress
    const allAttempts = await attemptsCollection
      .find({
        studentId: session.userId,
        topic: quiz.topic,
      })
      .toArray()

    // Map to typed attempts for calculations
    const typedAttempts = allAttempts.map((a: any) => ({
      studentId: String(a.studentId),
      questionId: String(a.questionId),
      topic: String(a.topic),
      selectedAnswer: Number(a.selectedAnswer),
      isCorrect: Boolean(a.isCorrect),
      timeSpentMs: Number(a.timeSpentMs),
      difficulty: a.difficulty as "easy" | "medium" | "hard",
      timestamp: new Date(a.timestamp),
    }))

    const correctAnswers = typedAttempts.filter((a) => a.isCorrect).length
    const totalAttempts = typedAttempts.length
    const { current: currentStreak, longest: longestStreak } = calculateStreak(typedAttempts)
    const masteryScore = calculateMasteryScore(typedAttempts)
    const proficiency = calculateProficiency(correctAnswers, totalAttempts)
    const totalTimeMs_all = typedAttempts.reduce((sum, a) => sum + a.timeSpentMs, 0)

    // Calculate difficulty breakdown
    const difficultyBreakdown = {
      easy: { correct: 0, total: 0 },
      medium: { correct: 0, total: 0 },
      hard: { correct: 0, total: 0 },
    }

    typedAttempts.forEach((a) => {
      difficultyBreakdown[a.difficulty].total++
      if (a.isCorrect) difficultyBreakdown[a.difficulty].correct++
    })

    await progressCollection.updateOne(
      { studentId: session.userId, topic: quiz.topic },
      {
        $set: {
          studentId: session.userId,
          topic: quiz.topic,
          proficiency,
          correctAnswers,
          totalAttempts,
          currentStreak,
          longestStreak,
          lastAttemptAt: now,
          totalTimeSpentMs: totalTimeMs_all,
          masteryScore,
          difficultyBreakdown,
          updatedAt: now,
        },
      },
      { upsert: true },
    )

    return NextResponse.json({
      score,
      feedback: generateFeedback(score, correctCount, responses.length),
      masteryScore,
      proficiency,
    })
  } catch (error) {
    console.error("Submit quiz error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

function generateFeedback(score: number, correct: number, total: number): string {
  if (score >= 90) return `Excellent! You got ${correct}/${total} correct. Keep up the momentum!`
  if (score >= 75) return `Great job! You got ${correct}/${total} correct. You're making solid progress.`
  if (score >= 60) return `Good effort! You got ${correct}/${total} correct. Review the topics you found challenging.`
  return `You got ${correct}/${total} correct. Let's practice more on these topics.`
}
