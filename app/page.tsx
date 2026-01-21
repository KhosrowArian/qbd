'use client'

import { useState } from 'react'
import { FileUpload } from '@/components/FileUpload'
import { QuizInterface } from '@/components/QuizInterface'
import { BookOpen } from 'lucide-react'

export default function Home() {
  const [activeBookId, setActiveBookId] = useState<string | null>(null)
  const [activeBookTitle, setActiveBookTitle] = useState<string | null>(null)

  const handleUploadSuccess = (bookId: string, title: string) => {
    setActiveBookId(bookId)
    setActiveBookTitle(title)
  }

  const handleNewUpload = () => {
    setActiveBookId(null)
    setActiveBookTitle(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <BookOpen className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-bold tracking-tight">Quiz App</h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Transform any book into an interactive study platform with AI-generated questions.
            Upload a PDF or text file to get started.
          </p>
        </div>

        {/* Main Content */}
        {!activeBookId ? (
          <FileUpload onUploadSuccess={handleUploadSuccess} />
        ) : (
          <div className="space-y-6">
            {/* Book Info Header */}
            <div className="flex items-center justify-between p-4 bg-card rounded-lg border">
              <div>
                <h2 className="text-xl font-semibold">Studying: {activeBookTitle}</h2>
                <p className="text-sm text-muted-foreground">Ready to test your knowledge?</p>
              </div>
              <button
                onClick={handleNewUpload}
                className="text-sm text-primary hover:underline"
              >
                Upload New Book
              </button>
            </div>

            {/* Quiz Interface */}
            <QuizInterface bookId={activeBookId} />
          </div>
        )}

        {/* Footer */}
        <footer className="mt-16 text-center text-sm text-muted-foreground">
          <p>Powered by Claude AI and Supabase</p>
        </footer>
      </div>
    </div>
  )
}
