# AdaptiveLearn - Adaptive Learning Platform

A comprehensive MERN-based adaptive learning platform that tracks student progress and dynamically assembles quizzes based on performance.

## Features

### For Students
- **Adaptive Quizzes**: Questions dynamically adjust difficulty based on mastery score
- **Immediate Feedback**: Get explanations after each answer
- **Progress Tracking**: Monitor proficiency per topic, streaks, and time-on-task
- **Personalized Learning**: Topics are recommended based on performance gaps

### For Instructors
- **Class Analytics**: View aggregate class performance and trends
- **Student Performance**: Track individual mastery growth and learning history
- **Learning Gap Identification**: Automatically identify topics where students struggle
- **Question Bank Management**: Create and manage questions by topic and difficulty

## Technology Stack

- **Frontend**: React 19 with Next.js 16 (App Router)
- **Backend**: Node.js/Express with Next.js API Routes
- **Database**: MongoDB
- **UI Components**: shadcn/ui with Tailwind CSS v4
- **Charts**: Recharts
- **Authentication**: JWT with bcryptjs
- **Type Safety**: TypeScript

## Database Schema

### Collections

**users**
- `_id`, `email`, `password`, `name`, `role` (student/instructor), `createdAt`, `updatedAt`

**questions**
- `_id`, `topic`, `difficulty`, `question`, `options[]`, `correctAnswer`, `explanation`, `createdBy`, `createdAt`

**quiz_attempts**
- `_id`, `studentId`, `questionId`, `topic`, `selectedAnswer`, `isCorrect`, `timeSpentMs`, `difficulty`, `timestamp`

**student_progress**
- `_id`, `studentId`, `topic`
- Proficiency metrics: `proficiency`, `correctAnswers`, `totalAttempts`
- Streak tracking: `currentStreak`, `longestStreak`
- Mastery: `masteryScore` (weighted recent attempts)
- Time tracking: `totalTimeSpentMs`, `lastAttemptAt`
- Difficulty breakdown: `difficultyBreakdown.{easy,medium,hard}.{correct,total}`

**quizzes**
- `_id`, `studentId`, `topic`, `questionIds[]`, `difficulty`, `startedAt`, `completedAt`, `score`, `isComplete`, `responses[]`

## Algorithms

### Mastery Score Calculation
\`\`\`
Rolling weighted average of last 20 attempts
Recent attempts weighted more heavily using exponential decay
Score: (0-100)
\`\`\`

### Difficulty Adaptation
- **Score ≥ 85%**: Next question difficulty → Hard
- **Score 65-84%**: Next question difficulty → Medium
- **Score < 65%**: Next question difficulty → Easy

### Learning Gap Detection
- Topics with proficiency < 60% across class
- Identifies struggling students per topic
- Recommends intervention strategies

### Streak Tracking
- Current streak: consecutive correct answers (most recent)
- Longest streak: personal best streak ever achieved
- Used as motivational metric and engagement indicator

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Login

### Questions
- `GET /api/questions?topic=X&difficulty=Y` - Get questions
- `POST /api/questions` - Create question (instructor only)

### Quiz
- `POST /api/quiz/generate` - Generate adaptive quiz
- `POST /api/quiz/submit` - Submit quiz responses

### Progress
- `GET /api/progress?topic=X` - Get student progress

### Analytics
- `GET /api/instructor/analytics` - Get class analytics (instructor only)

## Getting Started

### Installation

\`\`\`bash
npm install
\`\`\`

### Environment Variables

\`\`\`
MONGODB_URI=mongodb://localhost:27017/adaptive-learning
JWT_SECRET=your-secret-key-change-in-production
\`\`\`

### Running Locally

\`\`\`bash
npm run dev
\`\`\`

Navigate to `http://localhost:3000`

### Seeding Questions

\`\`\`bash
npx ts-node scripts/seed-questions.ts
\`\`\`

## UI Components

### Student Interface
- **Topic Selector**: Browse available topics with progress visualization
- **Quiz Interface**: Interactive quiz with immediate feedback
- **Quiz Completion**: Score display with mastery metrics
- **Progress Overview**: Dashboard with charts and detailed progress tracking

### Instructor Interface
- **Analytics Dashboard**: Class performance overview with charts
- **Student Progress Cards**: Individual student mastery and activity
- **Learning Gaps Tab**: Topics needing intervention
- **Question Manager**: Create and manage question bank

## Key Features Implementation

### Adaptive Algorithm
The platform adjusts quiz difficulty in real-time based on:
1. Recent quiz performance (last 20 attempts weighted exponentially)
2. Per-topic mastery score
3. Current streak and engagement

### Progress Persistence
All student interactions are tracked:
- Quiz response correctness and timing
- Per-question difficulty and topic
- Cumulative proficiency and mastery scores
- Engagement metrics (streaks, time-on-task)

### Instant Feedback
Students receive:
- Correct/incorrect indication
- Detailed explanation
- Progress update
- Next-difficulty hint

## Performance Optimization

- JWT tokens for stateless authentication
- MongoDB indexing on studentId, topic, timestamp
- Client-side caching with localStorage
- Optimistic UI updates

## Future Enhancements

- Real-time collaboration features
- Advanced analytics with trend prediction
- Spaced repetition algorithm
- Gamification (achievements, leaderboards)
- Mobile app
- Integration with LMS platforms

## License

MIT
