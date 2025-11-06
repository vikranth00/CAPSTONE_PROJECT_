import type { Question } from "./types"

type GeneratedQuestion = Pick<
  Question,
  "topic" | "difficulty" | "question" | "options" | "correctAnswer" | "explanation"
>

export async function generateQuestionsFromProvider(
  topic: string,
  difficulty: "easy" | "medium" | "hard",
  total: number,
): Promise<GeneratedQuestion[]> {
  const apiKey = process.env.QUIZ_API_KEY
  const apiUrl = process.env.QUIZ_API_URL

  if (!apiKey || !apiUrl) {
    // Provider not configured; return empty to trigger DB fallback
    return []
  }

  try {
  // quizapi.io specific handling (GET with X-Api-Key header, query params)
  if (apiUrl.includes("quizapi.io")) {
      const url = new URL(apiUrl)
      url.searchParams.set("difficulty", difficulty)
      url.searchParams.set("limit", String(total))
      // Map our topic to tags. If your topic naming differs, adjust here.
      url.searchParams.set("tags", topic)

      const res = await fetch(url.toString(), {
        method: "GET",
        headers: {
          "X-Api-Key": apiKey,
        },
        cache: "no-store",
      })

      if (!res.ok) {
        console.error("Quiz provider error:", res.status, await safeText(res))
        return []
      }

      const data = await res.json()
      if (!Array.isArray(data)) return []

      // Transform quizapi.io shape into our shape
      const normalized: GeneratedQuestion[] = []
      for (const item of data.slice(0, total)) {
        const answers = item?.answers || {}
        const options = [
          answers.answer_a,
          answers.answer_b,
          answers.answer_c,
          answers.answer_d,
          answers.answer_e,
          answers.answer_f,
        ].filter((v: any) => typeof v === "string")

        if (!item?.question || options.length === 0) continue

        const correctMap = item?.correct_answers || {}
        // Find first correct answer index among a..f
        const letters = ["a", "b", "c", "d", "e", "f"]
        let correctIndex = 0
        for (let i = 0; i < letters.length; i++) {
          const key = `answer_${letters[i]}_correct`
          if (correctMap[key] === "true") {
            correctIndex = i
            break
          }
        }

        const diff: "easy" | "medium" | "hard" = ["easy", "medium", "hard"].includes(item?.difficulty)
          ? item.difficulty
          : difficulty

        normalized.push({
          topic,
          difficulty: diff,
          question: String(item.question),
          options,
          correctAnswer: correctIndex,
          explanation: typeof item.explanation === "string" ? item.explanation : "",
        })
      }
      return normalized
    }

    // Generic provider: POST with Bearer and JSON body { topic, difficulty, total }
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ topic, difficulty, total }),
      cache: "no-store",
    })

    if (!res.ok) {
      console.error("Quiz provider error:", res.status, await safeText(res))
      return []
    }

    const data = await res.json()
    const items = Array.isArray(data?.questions) ? data.questions : []
    return items
      .slice(0, total)
      .map((q: any): GeneratedQuestion | null => {
        if (!q || typeof q.question !== "string" || !Array.isArray(q.options)) return null
        const idx = typeof q.correctAnswer === "number" ? q.correctAnswer : 0
        const expl = typeof q.explanation === "string" ? q.explanation : ""
        const diff: "easy" | "medium" | "hard" = ["easy", "medium", "hard"].includes(q.difficulty)
          ? q.difficulty
          : difficulty
        return {
          topic,
          difficulty: diff,
          question: q.question,
          options: q.options,
          correctAnswer: idx,
          explanation: expl,
        }
      })
      .filter(Boolean) as GeneratedQuestion[]
  } catch (err) {
    console.error("Quiz provider fetch failed:", err)
    return []
  }
}

async function safeText(res: Response) {
  try {
    return await res.text()
  } catch {
    return ""
  }
}
