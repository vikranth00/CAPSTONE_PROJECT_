export interface User {
  _id?: string
  email: string
  password: string // hashed
  name: string
  role: "student" | "instructor"
  createdAt: Date
  updatedAt: Date
}

export interface Question {
  _id?: string
  topic: string
  difficulty: "easy" | "medium" | "hard"
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
  createdBy: string // instructor ID
  createdAt: Date
}

export interface QuizAttempt {
  _id?: string
  studentId: string
  questionId: string
  topic: string
  selectedAnswer: number
  isCorrect: boolean
  timeSpentMs: number
  difficulty: "easy" | "medium" | "hard"
  timestamp: Date
}

export interface StudentProgress {
  _id?: string
  studentId: string
  topic: string
  // Proficiency: average score on this topic (0-100)
  proficiency: number
  // Number of correct answers
  correctAnswers: number
  // Total attempts
  totalAttempts: number
  // Current streak
  currentStreak: number
  // Longest streak
  longestStreak: number
  // Last attempt timestamp
  lastAttemptAt: Date
  // Time spent (in milliseconds)
  totalTimeSpentMs: number
  // Rolling mastery score (weighted recent attempts)
  masteryScore: number
  // Topics performed on
  difficultyBreakdown: {
    easy: { correct: number; total: number }
    medium: { correct: number; total: number }
    hard: { correct: number; total: number }
  }
  updatedAt: Date
}

export interface Quiz {
  _id?: string
  studentId: string
  questionIds: string[]
  startedAt: Date
  completedAt?: Date
  score?: number
  isComplete: boolean
}

export interface SessionContext {
  userId?: string
  userRole?: "student" | "instructor"
}
