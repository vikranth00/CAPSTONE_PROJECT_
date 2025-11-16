"use client"

import { AnalyticsDashboard } from "@/components/instructor/analytics-dashboard"
import { QuestionManager } from "@/components/instructor/question-manager"
import { QuizCompletion } from "@/components/student/quiz-completion"
import { QuizInterface } from "@/components/student/quiz-interface"
import { TopicSelector } from "@/components/student/topic-selector"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarChart3, BookOpen, Zap } from "lucide-react"
import { useEffect, useState } from "react"

export default function LandingPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [userRole, setUserRole] = useState<"student" | "instructor" | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const storedToken = localStorage.getItem("token")
    const storedRole = localStorage.getItem("userRole")
    if (storedToken && storedRole) {
      setToken(storedToken)
      setUserRole(storedRole as "student" | "instructor")
      setIsLoggedIn(true)
    }
  }, [])

  const handleRegister = async (role: "student" | "instructor") => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name, role }),
      })
      const data = await response.json()
      if (response.ok) {
        localStorage.setItem("token", data.token)
        localStorage.setItem("userRole", role)
        setToken(data.token)
        setUserRole(role)
        setIsLoggedIn(true)
      }
    } catch (error) {
      console.error("Registration failed:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogin = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })
      const data = await response.json()
      if (response.ok) {
        localStorage.setItem("token", data.token)
        localStorage.setItem("userRole", data.user.role)
        setToken(data.token)
        setUserRole(data.user.role)
        setIsLoggedIn(true)
      }
    } catch (error) {
      console.error("Login failed:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("userRole")
    setToken(null)
    setUserRole(null)
    setIsLoggedIn(false)
  }

  if (isLoggedIn) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-6 h-6 text-primary" />
              <h1 className="text-2xl font-bold">AdaptiveLearn</h1>
            </div>
            <Button onClick={handleLogout} variant="outline">
              Logout
            </Button>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 py-8">
          {userRole === "student" ? <StudentDashboard token={token!} /> : <InstructorDashboard token={token!} />}
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <header className="border-b border-border bg-background/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-2">
          <Zap className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-bold">AdaptiveLearn</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">Personalized Learning Powered by AI</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Adaptive quizzes that learn from your performance, immediate feedback, and instructor analytics to drive
            mastery.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card>
            <CardHeader>
              <BookOpen className="w-8 h-8 text-primary mb-2" />
              <CardTitle>Adaptive Quizzes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Questions that adapt to your skill level, providing the right challenge to accelerate learning.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Zap className="w-8 h-8 text-accent mb-2" />
              <CardTitle>Instant Feedback</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Get detailed explanations immediately after each question to reinforce understanding.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <BarChart3 className="w-8 h-8 text-primary mb-2" />
              <CardTitle>Deep Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Track mastery growth, identify learning gaps, and make data-driven decisions.
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle>Get Started</CardTitle>
            <CardDescription>Create account or login</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="register">Register</TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="space-y-4">
                <Input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                <Input
                  placeholder="Password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <Button onClick={handleLogin} disabled={isLoading} className="w-full">
                  {isLoading ? "Logging in..." : "Login"}
                </Button>
              </TabsContent>

              <TabsContent value="register" className="space-y-4">
                <Input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
                <Input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                <Input
                  placeholder="Password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <div className="grid grid-cols-2 gap-2">
                  <Button onClick={() => handleRegister("student")} disabled={isLoading} variant="outline">
                    Student
                  </Button>
                  <Button onClick={() => handleRegister("instructor")} disabled={isLoading} variant="outline">
                    Instructor
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}

function StudentDashboard({ token }: { token: string }) {
  const [screen, setScreen] = useState<"topics" | "quiz" | "completion">("topics")
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null)
  const [quizData, setQuizData] = useState<any>(null)
  const [completionData, setCompletionData] = useState<any>(null)

  const handleSelectTopic = async (topic: string, count: number) => {
    setSelectedTopic(topic)
    try {
      const response = await fetch("/api/quiz/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ topic, count }),
      })
      const data = await response.json()
      setQuizData(data)
      setScreen("quiz")
    } catch (error) {
      console.error("Failed to generate quiz:", error)
    }
  }

  const handleQuizComplete = (
    score: number,
    feedback: string,
    data?: { masteryScore?: number; proficiency?: number },
  ) => {
    setCompletionData({
      score,
      feedback,
      masteryScore: data?.masteryScore ?? 0,
      proficiency: data?.proficiency ?? 0,
    })
    setScreen("completion")
  }

  return (
    <>
  {screen === "topics" && <TopicSelector token={token} onStartQuiz={handleSelectTopic} />}
      {screen === "quiz" && quizData && (
        <QuizInterface
          quizId={quizData.quizId}
          questions={quizData.questions}
          token={token}
          onComplete={handleQuizComplete}
        />
      )}
      {screen === "completion" && completionData && (
        <QuizCompletion {...completionData} onRetake={() => setScreen("topics")} onReturn={() => setScreen("topics")} />
      )}
    </>
  )
}

function InstructorDashboard({ token }: { token: string }) {
  const [tab, setTab] = useState<"analytics" | "questions">("analytics")

  return (
    <Tabs value={tab} onValueChange={(v) => setTab(v as "analytics" | "questions")}>
      <TabsList>
        <TabsTrigger value="analytics">Analytics</TabsTrigger>
        <TabsTrigger value="questions">Question Bank</TabsTrigger>
      </TabsList>

      <TabsContent value="analytics" className="mt-6">
        <AnalyticsDashboard token={token} />
      </TabsContent>

      <TabsContent value="questions" className="mt-6 space-y-6">
        <QuestionManager
          token={token}
          onQuestionAdded={() => {
            // Refresh analytics
          }}
        />
      </TabsContent>
    </Tabs>
  )
}
