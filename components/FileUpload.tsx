'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Upload, FileText, Loader2 } from 'lucide-react'

interface FileUploadProps {
  onUploadSuccess: (bookId: string, title: string) => void
}

export function FileUpload({ onUploadSuccess }: FileUploadProps) {
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      const isValidType = selectedFile.name.endsWith('.pdf') || selectedFile.name.endsWith('.txt')
      if (!isValidType) {
        setError('Please select a PDF or TXT file')
        return
      }
      setFile(selectedFile)
      setError(null)
    }
  }

  const handleUpload = async () => {
    if (!file) return

    setUploading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        // Show detailed error information
        const errorMsg = data.error || 'Upload failed'
        const details = data.details ? `: ${data.details}` : ''
        const hint = data.hint ? `\n\nHint: ${data.hint}` : ''
        throw new Error(`${errorMsg}${details}${hint}`)
      }

      // Automatically generate questions after upload
      const chapterResponse = await fetch('/api/generate-questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bookId: data.book.id,
          chapterId: data.chapter?.id || null,
          numQuestions: 10,
        }),
      })

      const questionsData = await chapterResponse.json()
      
      if (!chapterResponse.ok) {
        console.error('Question generation failed:', questionsData)
        // Still proceed - questions can be generated later
      }

      onUploadSuccess(data.book.id, data.book.title)
    } catch (err: any) {
      setError(err.message || 'Failed to upload file')
    } finally {
      setUploading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload a Book</CardTitle>
        <CardDescription>
          Upload a PDF or text file to generate quiz questions
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <label
            htmlFor="file-upload"
            className="flex items-center gap-2 px-4 py-2 border border-dashed rounded-lg cursor-pointer hover:bg-accent transition-colors"
          >
            <Upload className="h-4 w-4" />
            <span className="text-sm">Choose File</span>
          </label>
          <input
            id="file-upload"
            type="file"
            accept=".pdf,.txt"
            onChange={handleFileChange}
            className="hidden"
            disabled={uploading}
          />
          {file && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <FileText className="h-4 w-4" />
              <span>{file.name}</span>
            </div>
          )}
        </div>

        {error && (
          <div className="text-sm text-red-500 bg-red-50 dark:bg-red-950 p-2 rounded">
            {error}
          </div>
        )}

        <Button
          onClick={handleUpload}
          disabled={!file || uploading}
          className="w-full"
        >
          {uploading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Uploading and generating questions...
            </>
          ) : (
            'Upload & Generate Questions'
          )}
        </Button>
      </CardContent>
    </Card>
  )
}

