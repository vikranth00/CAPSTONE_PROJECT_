"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle, TrendingUp, Zap } from "lucide-react"

interface QuizCompletionProps {
  score: number
  feedback: string
  masteryScore: number
  proficiency: number
  onRetake: () => void
  onReturn: () => void
}

export function QuizCompletion({
  score,
  feedback,
  masteryScore,
  proficiency,
  onRetake,
  onReturn,
}: QuizCompletionProps) {
  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600"
    if (score >= 75) return "text-blue-600"
    if (score >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  const getScoreBgColor = (score: number) => {
    if (score >= 90) return "bg-green-50"
    if (score >= 75) return "bg-blue-50"
    if (score >= 60) return "bg-yellow-50"
    return "bg-red-50"
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Score Card */}
      <Card className={getScoreBgColor(score)}>
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <CheckCircle className={`w-16 h-16 ${getScoreColor(score)}`} />
          </div>
          <div>
            <CardTitle className="text-3xl mb-2">Quiz Complete!</CardTitle>
            <div className={`text-5xl font-bold ${getScoreColor(score)}`}>{score}%</div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-center text-lg font-medium">{feedback}</p>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 gap-4 pt-4">
            <div className="bg-background/50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-4 h-4 text-primary" />
                <span className="text-sm text-muted-foreground">Mastery Score</span>
              </div>
              <p className="text-2xl font-bold text-primary">{masteryScore}%</p>
            </div>
            <div className="bg-background/50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-accent" />
                <span className="text-sm text-muted-foreground">Proficiency</span>
              </div>
              <p className="text-2xl font-bold text-accent">{proficiency}%</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button onClick={onRetake} variant="outline" className="flex-1 bg-transparent">
          Retake Quiz
        </Button>
        <Button onClick={onReturn} className="flex-1">
          Return to Dashboard
        </Button>
      </div>
    </div>
  )
}
