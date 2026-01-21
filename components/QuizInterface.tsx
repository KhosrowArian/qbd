'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle2, XCircle, ArrowRight, Loader2 } from 'lucide-react'
import { supabase, type Question } from '@/lib/supabase'
import { cn } from '@/lib/utils'

interface QuizInterfaceProps {
  bookId: string
}

export function QuizInterface({ bookId }: QuizInterfaceProps) {
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showExplanation, setShowExplanation] = useState(false)
  const [score, setScore] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadQuestions()
  }, [bookId])

  const loadQuestions = async () => {
    try {
      setLoading(true)
      const { data, error: fetchError } = await supabase
        .from('questions')
        .select('*')
        .eq('book_id', bookId)
        .order('created_at', { ascending: true })

      if (fetchError) throw fetchError

      if (!data || data.length === 0) {
        setError('No questions found for this book. Please generate questions first.')
        return
      }

      setQuestions(data)
    } catch (err: any) {
      setError(err.message || 'Failed to load questions')
    } finally {
      setLoading(false)
    }
  }

  const handleAnswerSelect = (index: number) => {
    if (showExplanation) return // Prevent changing answer after selection
    setSelectedAnswer(index)
  }

  const handleSubmit = () => {
    if (selectedAnswer === null) return

    const currentQuestion = questions[currentIndex]
    const isCorrect = selectedAnswer === currentQuestion.correct_index

    if (isCorrect) {
      setScore(score + 1)
    }

    setShowExplanation(true)
  }

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1)
      setSelectedAnswer(null)
      setShowExplanation(false)
    }
  }

  const getOptionLabel = (index: number) => {
    return String.fromCharCode(65 + index) // A, B, C, D
  }

  const getOptions = (question: Question) => {
    return [
      question.option_a,
      question.option_b,
      question.option_c,
      question.option_d,
    ]
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-red-500">{error}</div>
        </CardContent>
      </Card>
    )
  }

  if (questions.length === 0) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            No questions available. Please upload a book and generate questions first.
          </div>
        </CardContent>
      </Card>
    )
  }

  const currentQuestion = questions[currentIndex]
  const options = getOptions(currentQuestion)
  const isLastQuestion = currentIndex === questions.length - 1

  return (
    <div className="space-y-6">
      {/* Progress Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Quiz Progress</CardTitle>
              <CardDescription>
                Question {currentIndex + 1} of {questions.length}
              </CardDescription>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{score}</div>
              <div className="text-sm text-muted-foreground">Correct</div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="w-full bg-secondary rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Question Card */}
      <Card>
        <CardHeader>
          {currentQuestion.concept && (
            <CardDescription>Concept: {currentQuestion.concept}</CardDescription>
          )}
          <CardTitle className="text-xl">{currentQuestion.question_text}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Answer Options */}
          <div className="space-y-2">
            {options.map((option, index) => {
              const isSelected = selectedAnswer === index
              const isCorrect = index === currentQuestion.correct_index
              const showFeedback = showExplanation

              return (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(index)}
                  disabled={showExplanation}
                  className={cn(
                    'w-full text-left p-4 rounded-lg border-2 transition-all',
                    'hover:bg-accent disabled:cursor-not-allowed',
                    isSelected && !showFeedback && 'border-primary bg-primary/10',
                    showFeedback && isCorrect && 'border-green-500 bg-green-50 dark:bg-green-950',
                    showFeedback && isSelected && !isCorrect && 'border-red-500 bg-red-50 dark:bg-red-950',
                    showFeedback && !isSelected && !isCorrect && 'border-muted'
                  )}
                >
                  <div className="flex items-center gap-3">
                    {showFeedback && isCorrect && (
                      <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0" />
                    )}
                    {showFeedback && isSelected && !isCorrect && (
                      <XCircle className="h-5 w-5 text-red-600 flex-shrink-0" />
                    )}
                    <span className="font-semibold">{getOptionLabel(index)}.</span>
                    <span>{option}</span>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Explanation */}
          {showExplanation && (
            <div className="mt-4 p-4 bg-muted rounded-lg space-y-2">
              <div className="font-semibold">Explanation:</div>
              <div className="text-sm">{currentQuestion.explanation}</div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 pt-4">
            {!showExplanation ? (
              <Button
                onClick={handleSubmit}
                disabled={selectedAnswer === null}
                className="flex-1"
              >
                Submit Answer
              </Button>
            ) : (
              <Button
                onClick={handleNext}
                disabled={isLastQuestion}
                className="flex-1"
              >
                {isLastQuestion ? 'Quiz Complete!' : (
                  <>
                    Next Question
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            )}
          </div>

          {/* Completion Message */}
          {isLastQuestion && showExplanation && (
            <div className="mt-4 p-4 bg-primary/10 rounded-lg text-center">
              <div className="font-semibold text-lg">Quiz Complete!</div>
              <div className="text-sm text-muted-foreground mt-1">
                You scored {score} out of {questions.length} ({Math.round((score / questions.length) * 100)}%)
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

