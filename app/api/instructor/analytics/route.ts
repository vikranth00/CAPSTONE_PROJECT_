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
    if (!session || session.userRole !== "instructor") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const db = await getDatabase()
    const progressCollection = db.collection("student_progress")
    const usersCollection = db.collection("users")
    const attemptsCollection = db.collection("quiz_attempts")

    // Get all students (in a real app, filter by class/course)
    const students = await usersCollection.find({ role: "student" }).toArray()

    // Get aggregated progress data
    const studentProgress = await Promise.all(
      students.map(async (student) => {
        const topicProgress = await progressCollection.find({ studentId: student._id.toString() }).toArray()

        const recentAttempts = await attemptsCollection
          .find({ studentId: student._id.toString() })
          .sort({ timestamp: -1 })
          .limit(100)
          .toArray()

        const averageMastery =
          topicProgress.length > 0
            ? Math.round(topicProgress.reduce((sum, p) => sum + p.masteryScore, 0) / topicProgress.length)
            : 0

        return {
          studentId: student._id.toString(),
          name: student.name,
          email: student.email,
          topicProgress,
          averageMastery,
          totalAttempts: recentAttempts.length,
          lastActiveAt: recentAttempts[0]?.timestamp || null,
        }
      }),
    )

    // Identify learning gaps across class
    const allProgress = await progressCollection.find({}).toArray()
    const topicStats: Record<string, any> = {}

    allProgress.forEach((p) => {
      if (!topicStats[p.topic]) {
        topicStats[p.topic] = {
          totalStudents: 0,
          averageProficiency: 0,
          averageMastery: 0,
          strugglingStudents: [],
        }
      }

      topicStats[p.topic].totalStudents++
      topicStats[p.topic].averageProficiency += p.proficiency
      topicStats[p.topic].averageMastery += p.masteryScore

      if (p.proficiency < 60) {
        topicStats[p.topic].strugglingStudents.push(p.studentId)
      }
    })

    Object.keys(topicStats).forEach((topic) => {
      const stats = topicStats[topic]
      stats.averageProficiency = Math.round(stats.averageProficiency / stats.totalStudents)
      stats.averageMastery = Math.round(stats.averageMastery / stats.totalStudents)
    })

    return NextResponse.json({
      studentProgress,
      topicStats,
      classStats: {
        totalStudents: students.length,
        averageClassMastery: Math.round(
          studentProgress.reduce((sum, s) => sum + s.averageMastery, 0) / studentProgress.length,
        ),
      },
    })
  } catch (error) {
    console.error("Analytics error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
