"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
} from "recharts"
import { TrendingUp, Target, AlertCircle, Search } from "lucide-react"

interface StudentProgress {
  studentId: string
  name: string
  email: string
  topicProgress: any[]
  averageMastery: number
  totalAttempts: number
  lastActiveAt: string
}

interface TopicStats {
  totalStudents: number
  averageProficiency: number
  averageMastery: number
  struglingStudents: string[]
}

interface AnalyticsDashboardProps {
  token: string
}

export function AnalyticsDashboard({ token }: AnalyticsDashboardProps) {
  const [studentProgress, setStudentProgress] = useState<StudentProgress[]>([])
  const [topicStats, setTopicStats] = useState<Record<string, TopicStats>>({})
  const [classStats, setClassStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      const response = await fetch("/api/instructor/analytics", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      setStudentProgress(data.studentProgress || [])
      setTopicStats(data.topicStats || {})
      setClassStats(data.classStats || {})
    } catch (error) {
      console.error("Failed to fetch analytics:", error)
    } finally {
      setLoading(false)
    }
  }

  const filteredStudents = studentProgress.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  // Prepare data for charts
  const masteryTrendData = studentProgress.slice(0, 10).map((s) => ({
    name: s.name.split(" ")[0],
    mastery: s.averageMastery,
  }))

  const topicMasteryData = Object.entries(topicStats).map(([topic, stats]) => ({
    topic,
    mastery: stats.averageMastery,
    proficiency: stats.averageProficiency,
    students: stats.totalStudents,
  }))

  const learningGapsData = Object.entries(topicStats)
    .filter(([_, stats]) => stats.averageProficiency < 60)
    .map(([topic, stats]) => ({
      topic,
      proficiency: stats.averageProficiency,
      strugglingCount: stats.struglingStudents.length,
    }))

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">Class Analytics</h1>
        <p className="text-muted-foreground">
          Monitor student progress, identify learning gaps, and track mastery growth
        </p>
      </div>

      {/* Class Stats Cards */}
      {classStats && (
        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardDescription>Total Students</CardDescription>
              <CardTitle className="text-3xl">{classStats.totalStudents}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Class Average Mastery</CardDescription>
              <CardTitle className="text-3xl text-primary">{classStats.averageClassMastery}%</CardTitle>
            </CardHeader>
          </Card>
        </div>
      )}

      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="students">Students</TabsTrigger>
          <TabsTrigger value="topics">Topics</TabsTrigger>
          <TabsTrigger value="gaps">Learning Gaps</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Student Mastery Distribution</CardTitle>
              <CardDescription>Average mastery scores across top students</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={masteryTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="mastery" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Topic Performance Overview</CardTitle>
              <CardDescription>Mastery vs Proficiency by topic</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" dataKey="proficiency" name="Proficiency %" />
                  <YAxis type="number" dataKey="mastery" name="Mastery %" />
                  <Tooltip cursor={{ strokeDasharray: "3 3" }} />
                  <Scatter name="Topics" data={topicMasteryData} fill="#a855f7" />
                </ScatterChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Students Tab */}
        <TabsContent value="students" className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <Search className="w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search students..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
          </div>

          <div className="space-y-2">
            {filteredStudents.map((student) => (
              <Card key={student.studentId} className="hover:border-primary/50">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold">{student.name}</h3>
                      <p className="text-sm text-muted-foreground">{student.email}</p>
                    </div>
                    <Badge variant="outline" className="ml-auto">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      {student.averageMastery}%
                    </Badge>
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Quiz Attempts</p>
                      <p className="text-lg font-semibold">{student.totalAttempts}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Topics</p>
                      <p className="text-lg font-semibold">{student.topicProgress.length}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Last Active</p>
                      <p className="text-lg font-semibold">
                        {student.lastActiveAt ? new Date(student.lastActiveAt).toLocaleDateString() : "Never"}
                      </p>
                    </div>
                  </div>

                  {/* Topic breakdown */}
                  {student.topicProgress.length > 0 && (
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-sm font-medium mb-2">Topic Proficiency</p>
                      <div className="space-y-1">
                        {student.topicProgress.slice(0, 5).map((tp) => (
                          <div key={tp.topic} className="flex items-center justify-between text-xs">
                            <span>{tp.topic}</span>
                            <div className="flex items-center gap-2">
                              <div className="w-32 bg-muted rounded-full h-2">
                                <div
                                  className="bg-primary h-2 rounded-full"
                                  style={{
                                    width: `${tp.proficiency}%`,
                                  }}
                                />
                              </div>
                              <span className="w-10 text-right">{tp.proficiency}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Topics Tab */}
        <TabsContent value="topics">
          <div className="space-y-4">
            {topicMasteryData.map((topic) => (
              <Card key={topic.topic}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-lg">{topic.topic}</h3>
                      <p className="text-sm text-muted-foreground">{topic.students} students practicing</p>
                    </div>
                    <div className="text-right">
                      <Badge className="mb-2 block">{topic.mastery}% Mastery</Badge>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-muted-foreground">Proficiency</span>
                        <span className="text-sm font-medium">{topic.proficiency}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-3">
                        <div className="bg-primary h-3 rounded-full" style={{ width: `${topic.proficiency}%` }} />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-muted-foreground">Mastery Score</span>
                        <span className="text-sm font-medium">{topic.mastery}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-3">
                        <div className="bg-accent h-3 rounded-full" style={{ width: `${topic.mastery}%` }} />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Learning Gaps Tab */}
        <TabsContent value="gaps">
          {learningGapsData.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <Target className="w-12 h-12 text-green-500 mx-auto mb-4" />
                  <p className="text-lg font-medium mb-1">No major learning gaps detected</p>
                  <p className="text-muted-foreground">All topics have above 60% class proficiency</p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {learningGapsData.map((gap) => (
                <Card key={gap.topic} className="border-yellow-200">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-1" />
                      <div className="flex-1">
                        <h3 className="font-semibold mb-1">{gap.topic}</h3>
                        <p className="text-sm text-muted-foreground mb-3">
                          {gap.strugglingCount} students need extra support
                        </p>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div className="bg-yellow-500 h-2 rounded-full" style={{ width: `${gap.proficiency}%` }} />
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">{gap.proficiency}% class proficiency</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
