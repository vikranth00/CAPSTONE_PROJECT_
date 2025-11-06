import type { QuizAttempt, StudentProgress } from "./types"

// Calculate rolling mastery score (weighted recent attempts more heavily)
export function calculateMasteryScore(attempts: QuizAttempt[]): number {
  if (attempts.length === 0) return 0

  // Weight recent attempts more heavily (exponential decay)
  let totalWeight = 0
  let weightedScore = 0

  attempts.slice(-20).forEach((attempt, index) => {
    // More recent attempts have higher weight
    const weight = Math.exp(index / 10)
    totalWeight += weight
    weightedScore += (attempt.isCorrect ? 1 : 0) * weight
  })

  return Math.round((weightedScore / totalWeight) * 100)
}

// Calculate streak based on recent attempts
export function calculateStreak(attempts: QuizAttempt[]): { current: number; longest: number } {
  if (attempts.length === 0) return { current: 0, longest: 0 }

  let currentStreak = 0
  let longestStreak = 0
  let tempStreak = 0

  for (let i = attempts.length - 1; i >= 0; i--) {
    if (attempts[i].isCorrect) {
      tempStreak++
      currentStreak = tempStreak
    } else {
      tempStreak = 0
    }
    longestStreak = Math.max(longestStreak, tempStreak)
  }

  return { current: currentStreak, longest: longestStreak }
}

// Determine next question difficulty based on performance
export function getNextDifficulty(masteryScore: number): "easy" | "medium" | "hard" {
  if (masteryScore >= 85) return "hard"
  if (masteryScore >= 65) return "medium"
  return "easy"
}

// Calculate proficiency (success rate)
export function calculateProficiency(correctAnswers: number, totalAttempts: number): number {
  if (totalAttempts === 0) return 0
  return Math.round((correctAnswers / totalAttempts) * 100)
}

// Identify learning gaps (topics with low proficiency)
export function identifyLearningGaps(progressByTopic: StudentProgress[], threshold = 60): StudentProgress[] {
  return progressByTopic.filter((p) => p.proficiency < threshold && p.totalAttempts >= 3)
}

// Get recommended topics for next session
export function getRecommendedTopics(progressByTopic: StudentProgress[]): string[] {
  return progressByTopic
    .sort((a, b) => {
      // Prioritize: lower mastery, recent practice
      const masteryDiff = a.masteryScore - b.masteryScore
      if (masteryDiff !== 0) return masteryDiff
      return b.lastAttemptAt.getTime() - a.lastAttemptAt.getTime()
    })
    .slice(0, 5)
    .map((p) => p.topic)
}
