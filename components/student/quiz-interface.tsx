"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { CheckCircle2, Clock, XCircle, Zap } from "lucide-react"
import { useEffect, useState } from "react"

interface Question {
  id: string
  question: string
  options: string[]
  difficulty: "easy" | "medium" | "hard"
}

interface QuizInterfaceProps {
  quizId: string
  questions: Question[]
  token: string
  onComplete: (score: number, feedback: string, data?: { masteryScore: number; proficiency: number }) => void
}

export function QuizInterface({ quizId, questions, token, onComplete }: QuizInterfaceProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [responses, setResponses] = useState<number[]>([])
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showFeedback, setShowFeedback] = useState(false)
  const [answered, setAnswered] = useState(false)
  const [timeSpent, setTimeSpent] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const hasQuestions = Array.isArray(questions) && questions.length > 0
  const progress = hasQuestions ? ((currentIndex + (answered ? 1 : 0)) / questions.length) * 100 : 0

  // Timer
  useEffect(() => {
    const timer = setInterval(() => setTimeSpent((t) => t + 1), 1000)
    return () => clearInterval(timer)
  }, [])

  const handleSelectAnswer = (index: number) => {
    if (!answered) {
      setSelectedAnswer(index)
    }
  }

  const handleSubmitAnswer = () => {
    if (selectedAnswer === null) return

    const newResponses = [...responses, selectedAnswer]
    setResponses(newResponses)
    setAnswered(true)
    setShowFeedback(true)
  }

  const handleNext = () => {
    if (!hasQuestions) return
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1)
      setSelectedAnswer(null)
      setShowFeedback(false)
      setAnswered(false)
    } else {
      submitQuiz(responses)
    }
  }

  const submitQuiz = async (finalResponsesParam?: number[]) => {
    setIsSubmitting(true)
    try {
      // Ensure we submit all answers; if param missing, include current selection if any
      const finalResponses = Array.isArray(finalResponsesParam)
        ? finalResponsesParam
        : selectedAnswer !== null
          ? [...responses, selectedAnswer]
          : [...responses]

      if (!quizId) throw new Error("Missing quizId")
      if (!token) throw new Error("Missing auth token")

      const response = await fetch("/api/quiz/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          quizId,
          responses: finalResponses.map((selectedAnswer) => ({
            selectedAnswer,
          })),
        }),
      })

      const data = await response.json()
      if (response.ok) {
        onComplete(data.score, data.feedback, {
          masteryScore: data.masteryScore,
          proficiency: data.proficiency,
        })
      } else {
        console.error("Submit quiz failed:", data)
        onComplete(0, data?.error || "Failed to submit quiz", {
          masteryScore: 0,
          proficiency: 0,
        })
      }
    } catch (error) {
      console.error("Failed to submit quiz:", error)
      onComplete(0, "An error occurred submitting your quiz.", {
        masteryScore: 0,
        proficiency: 0,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const difficultyColors = {
    easy: "bg-green-100 text-green-800",
    medium: "bg-yellow-100 text-yellow-800",
    hard: "bg-red-100 text-red-800",
  }

  // Early fallback UI

  if (!hasQuestions || !questions[currentIndex]) {
    return (
      <div className="w-full max-w-2xl mx-auto space-y-6">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">No questions available for this quiz.</p>
            <div className="mt-4">
              <Button onClick={() => onComplete(0, "No questions available.")}>Return</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const q = questions[currentIndex]!
  const isCorrect = selectedAnswer === 0 // Placeholder logic

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-muted-foreground">
              Question {currentIndex + 1} of {questions.length}
            </span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Clock className="w-4 h-4" />
            {Math.floor(timeSpent / 60)}:{String(timeSpent % 60).padStart(2, "0")}
          </div>
        </div>
        <Progress value={progress} className="h-2" />
        <div className="flex gap-2">
          <Badge className={difficultyColors[q.difficulty]}>{q.difficulty}</Badge>
        </div>
      </div>

      {/* Question Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">{q.question}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Answer Options */}
          <div className="space-y-2">
            {q.options.map((option: string, index: number) => (
              <button
                key={index}
                onClick={() => handleSelectAnswer(index)}
                disabled={answered}
                className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                  selectedAnswer === index ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"
                } ${answered ? "cursor-default" : "cursor-pointer"} ${
                  answered && index === 0
                    ? "border-green-500 bg-green-50"
                    : answered && selectedAnswer === index && index !== 0
                      ? "border-red-500 bg-red-50"
                      : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      selectedAnswer === index ? "border-primary bg-primary" : "border-border"
                    }`}
                  >
                    {selectedAnswer === index && <div className="w-2 h-2 bg-white rounded-full" />}
                  </div>
                  <span>{option}</span>
                  {answered && index === 0 && <CheckCircle2 className="w-5 h-5 text-green-500 ml-auto" />}
                  {answered && selectedAnswer === index && index !== 0 && (
                    <XCircle className="w-5 h-5 text-red-500 ml-auto" />
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Feedback */}
          {showFeedback && (
            <div
              className={`p-4 rounded-lg ${
                isCorrect ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"
              }`}
            >
              <p className="font-medium mb-2">{isCorrect ? "Correct!" : "Incorrect"}</p>
              <p className="text-sm text-muted-foreground">
                The correct answer is option 1. Keep practicing to strengthen your understanding.
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            {!answered ? (
              <Button onClick={handleSubmitAnswer} disabled={selectedAnswer === null} className="flex-1">
                Submit Answer
              </Button>
            ) : (
              <Button onClick={handleNext} disabled={isSubmitting} className="flex-1">
                {currentIndex === questions.length - 1 ? "Complete Quiz" : "Next Question"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Progress Summary */}
      <Card className="bg-muted/50">
        <CardContent className="pt-6">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-primary">{responses.filter((r, i) => r === 0).length}</p>
              <p className="text-xs text-muted-foreground">Correct</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-accent">{currentIndex + 1}</p>
              <p className="text-xs text-muted-foreground">Question</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-muted-foreground">
                {questions.length - currentIndex - (answered ? 1 : 0)}
              </p>
              <p className="text-xs text-muted-foreground">Remaining</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
