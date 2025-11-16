"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { BookOpen, Clock, TrendingUp, Zap } from "lucide-react"
import { useEffect, useState } from "react"

interface Topic {
  name: string
  proficiency: number
  masteryScore: number
  totalAttempts: number
  currentStreak: number
  lastAttemptAt: string
}

interface TopicSelectorProps {
  token: string
  onStartQuiz: (topic: string, count: number) => void
}

export function TopicSelector({ token, onStartQuiz }: TopicSelectorProps) {
  const [topics, setTopics] = useState<Topic[]>([])
  const [loading, setLoading] = useState(true)
  const [count, setCount] = useState<number>(10)
  const defaultTopics = [
    { name: "Biology" },
    { name: "Mathematics" },
    { name: "History" },
  ]

  useEffect(() => {
    fetchTopics()
  }, [])

  const fetchTopics = async () => {
    try {
      const response = await fetch("/api/progress", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      const raw = Array.isArray(data?.progress) ? data.progress : []
      const mapped: Topic[] = raw
        .map((p: any) => ({
          name: p?.topic ?? "",
          proficiency: Number(p?.proficiency ?? 0),
          masteryScore: Number(p?.masteryScore ?? 0),
          totalAttempts: Number(p?.totalAttempts ?? 0),
          currentStreak: Number(p?.currentStreak ?? 0),
          lastAttemptAt: String(p?.lastAttemptAt ?? new Date().toISOString()),
        }))
        .filter((t: Topic) => !!t.name)
      setTopics(mapped)
    } catch (error) {
      console.error("Failed to fetch topics:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="grid gap-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
    )
  }

  const getMasteryColor = (score: number) => {
    if (score >= 85) return "bg-green-100 text-green-800"
    if (score >= 65) return "bg-blue-100 text-blue-800"
    return "bg-yellow-100 text-yellow-800"
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold mb-1">Select a Topic</h2>
        <div className="flex items-center gap-3 text-muted-foreground">
          <p>Choose what you'd like to practice today</p>
          <div className="flex items-center gap-2">
            <span className="text-sm">Questions:</span>
            <Select value={String(count)} onValueChange={(v) => setCount(Number(v))}>
              <SelectTrigger className="w-24">
                <SelectValue placeholder="10" />
              </SelectTrigger>
              <SelectContent>
                {[5, 10, 15, 20].map((n) => (
                  <SelectItem key={n} value={String(n)}>
                    {n}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        {topics.length === 0 ? (
          <>
            {defaultTopics.map((t) => (
              <Card
                key={t.name}
                className="hover:border-primary/50 transition-colors cursor-pointer"
                onClick={() => onStartQuiz(t.name, count)}
              >
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-1 p-2 bg-primary/10 rounded-lg">
                        <BookOpen className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{t.name}</h3>
                        <p className="text-sm text-muted-foreground">Start practicing now</p>
                      </div>
                    </div>
                    <Badge className="bg-blue-100 text-blue-800">New</Badge>
                  </div>
                  <Button onClick={() => onStartQuiz(t.name, count)} className="w-full mt-4">
                    Start Quiz
                  </Button>
                </CardContent>
              </Card>
            ))}
          </>
        ) : (
          topics.map((topic, index) => (
            <Card
              key={`${topic.name}-${index}`}
              className="hover:border-primary/50 transition-colors cursor-pointer"
              onClick={() => onStartQuiz(topic.name, count)}
            >
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-1 p-2 bg-primary/10 rounded-lg">
                      <BookOpen className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{topic.name}</h3>
                      <p className="text-sm text-muted-foreground">{topic.totalAttempts} attempts</p>
                    </div>
                  </div>
                  <Badge className={getMasteryColor(topic.masteryScore)}>{topic.masteryScore}% Mastery</Badge>
                </div>

                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-primary" />
                    <span className="text-muted-foreground">{topic.proficiency}% skill</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-accent" />
                    <span className="text-muted-foreground">{topic.currentStreak} streak</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">{new Date(topic.lastAttemptAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <Button onClick={() => onStartQuiz(topic.name, count)} className="w-full mt-4">
                  Start Quiz
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
