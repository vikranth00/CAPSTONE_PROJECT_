"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { Target, Clock, Zap } from "lucide-react"

interface TopicProgress {
  topic: string
  proficiency: number
  masteryScore: number
  currentStreak: number
  longestStreak: number
  totalAttempts: number
  totalTimeSpentMs: number
  difficultyBreakdown: {
    easy: { correct: number; total: number }
    medium: { correct: number; total: number }
    hard: { correct: number; total: number }
  }
}

interface ProgressOverviewProps {
  token: string
}

export function ProgressOverview({ token }: ProgressOverviewProps) {
  const [topicProgress, setTopicProgress] = useState<TopicProgress[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProgress()
  }, [])

  const fetchProgress = async () => {
    try {
      const response = await fetch("/api/progress", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      setTopicProgress(data.progress || [])
    } catch (error) {
      console.error("Failed to fetch progress:", error)
    } finally {
      setLoading(false)
    }
  }

  const overallMastery =
    topicProgress.length > 0
      ? Math.round(topicProgress.reduce((sum, p) => sum + p.masteryScore, 0) / topicProgress.length)
      : 0

  const masteryChartData = topicProgress
    .sort((a, b) => b.masteryScore - a.masteryScore)
    .slice(0, 8)
    .map((p) => ({
      name: p.topic,
      mastery: p.masteryScore,
      proficiency: p.proficiency,
    }))

  const streakData = topicProgress
    .filter((p) => p.currentStreak > 0)
    .map((p) => ({
      topic: p.topic,
      streak: p.currentStreak,
    }))

  const getMasteryColor = (score: number) => {
    if (score >= 85) return "#22c55e"
    if (score >= 70) return "#3b82f6"
    if (score >= 50) return "#f59e0b"
    return "#ef4444"
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-1">Your Progress</h2>
        <p className="text-muted-foreground">Track your learning journey and mastery growth</p>
      </div>

      {/* Overall Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Overall Mastery</CardDescription>
            <CardTitle className="text-3xl text-primary">{overallMastery}%</CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Topics Covered</CardDescription>
            <CardTitle className="text-3xl">{topicProgress.length}</CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Attempts</CardDescription>
            <CardTitle className="text-3xl">{topicProgress.reduce((sum, p) => sum + p.totalAttempts, 0)}</CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Best Streak</CardDescription>
            <CardTitle className="text-3xl text-accent">
              {Math.max(...topicProgress.map((p) => p.longestStreak), 0)}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Mastery by Topic */}
      <Card>
        <CardHeader>
          <CardTitle>Mastery by Topic</CardTitle>
          <CardDescription>Your performance across different topics</CardDescription>
        </CardHeader>
        <CardContent>
          {masteryChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={masteryChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="mastery" fill="#3b82f6" name="Mastery %" />
                <Bar dataKey="proficiency" fill="#a855f7" name="Proficiency %" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-muted-foreground py-8">No progress data yet. Start with a quiz!</p>
          )}
        </CardContent>
      </Card>

      {/* Active Streaks */}
      {streakData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-accent" />
              Active Streaks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {streakData.map((s) => (
                <div key={s.topic} className="flex items-center justify-between">
                  <span className="font-medium">{s.topic}</span>
                  <Badge variant="secondary">{s.streak} in a row</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Detailed Topic Cards */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Detailed Progress</h3>
        <div className="grid gap-4">
          {topicProgress.map((progress) => (
            <Card key={progress.topic}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="font-semibold text-lg">{progress.topic}</h4>
                    <p className="text-sm text-muted-foreground">{progress.totalAttempts} attempts</p>
                  </div>
                  <Badge className="text-base">{progress.masteryScore}% Mastery</Badge>
                </div>

                <div className="space-y-3 mb-4">
                  {/* Proficiency Meter */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Proficiency</span>
                      <span className="text-sm font-medium">{progress.proficiency}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-primary h-2 rounded-full" style={{ width: `${progress.proficiency}%` }} />
                    </div>
                  </div>

                  {/* Mastery Meter */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Mastery Score</span>
                      <span className="text-sm font-medium">{progress.masteryScore}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-accent h-2 rounded-full" style={{ width: `${progress.masteryScore}%` }} />
                    </div>
                  </div>
                </div>

                {/* Streak & Time */}
                <div className="grid grid-cols-3 gap-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-accent" />
                    <div>
                      <p className="text-muted-foreground text-xs">Current Streak</p>
                      <p className="font-semibold">{progress.currentStreak}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-primary" />
                    <div>
                      <p className="text-muted-foreground text-xs">Best Streak</p>
                      <p className="font-semibold">{progress.longestStreak}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <div>
                      <p className="text-muted-foreground text-xs">Time Spent</p>
                      <p className="font-semibold">{Math.round(progress.totalTimeSpentMs / 60000)}m</p>
                    </div>
                  </div>
                </div>

                {/* Difficulty Breakdown */}
                <div className="mt-4 pt-4 border-t">
                  <p className="text-sm font-medium mb-3">Performance by Difficulty</p>
                  <div className="space-y-2">
                    {Object.entries(progress.difficultyBreakdown).map(([difficulty, stats]) => (
                      <div key={difficulty} className="flex items-center gap-3">
                        <span className="text-xs font-medium capitalize w-12">{difficulty}</span>
                        <div className="flex-1">
                          <div className="w-full bg-muted rounded h-1.5">
                            <div
                              className={`h-1.5 rounded ${
                                difficulty === "easy"
                                  ? "bg-green-500"
                                  : difficulty === "medium"
                                    ? "bg-yellow-500"
                                    : "bg-red-500"
                              }`}
                              style={{
                                width: `${stats.total > 0 ? (stats.correct / stats.total) * 100 : 0}%`,
                              }}
                            />
                          </div>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {stats.correct}/{stats.total}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
