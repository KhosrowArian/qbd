import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { getSupabase, validateSupabaseConfig } from '@/lib/supabase'
import { z } from 'zod'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '')

const QuestionSchema = z.object({
  question_text: z.string(),
  option_a: z.string(),
  option_b: z.string(),
  option_c: z.string(),
  option_d: z.string(),
  correct_index: z.number().int().min(0).max(3),
  explanation: z.string(),
  concept: z.string().optional(),
})

const QuestionsResponseSchema = z.object({
  questions: z.array(QuestionSchema),
})

export const maxDuration = 120 // Allow up to 2 minutes for question generation

export async function POST(request: NextRequest) {
  try {
    validateSupabaseConfig()
    const supabase = getSupabase()

    const { bookId, chapterId, numQuestions = 10 } = await request.json()

    if (!bookId) {
      return NextResponse.json({ error: 'bookId is required' }, { status: 400 })
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'Gemini API key not configured' }, { status: 500 })
    }

    // Fetch chapter content from database
    let textContent = ''

    if (chapterId) {
      const { data: chapter, error: chapterError } = await supabase
        .from('chapters')
        .select('content')
        .eq('id', chapterId)
        .single()

      if (chapterError || !chapter?.content) {
        return NextResponse.json({ error: 'Chapter not found or has no content' }, { status: 404 })
      }
      textContent = chapter.content
    } else {
      // If no chapter, get all chapters for the book
      const { data: chapters, error: chaptersError } = await supabase
        .from('chapters')
        .select('content')
        .eq('book_id', bookId)
        .order('chapter_number', { ascending: true })

      if (chaptersError || !chapters || chapters.length === 0) {
        return NextResponse.json({ error: 'No chapters found for this book' }, { status: 404 })
      }
      textContent = chapters.map(c => c.content).join('\n\n')
    }

    if (!textContent || textContent.trim().length === 0) {
      return NextResponse.json({ error: 'No text content available' }, { status: 400 })
    }

    // Truncate text if too long (Claude has token limits)
    const maxLength = 100000 // Roughly 25k tokens
    const truncatedText = textContent.length > maxLength ? textContent.substring(0, maxLength) + '...' : textContent

    // Create prompt for Gemini
    const prompt = `You are an expert educator creating high-quality multiple-choice questions for study purposes.

Extract the ${numQuestions} most important concepts from the following text and create comprehensive multiple-choice questions for each concept.

For each question:
1. Write a clear, unambiguous question that tests understanding (not just recall)
2. Provide 4 answer options (A, B, C, D)
3. Ensure only ONE option is clearly correct
4. Make the incorrect options plausible but clearly wrong (common misconceptions work well)
5. Provide a detailed explanation that teaches why the correct answer is right and why the others are wrong
6. Include the main concept being tested

Return your response as a JSON object with this exact structure:
{
  "questions": [
    {
      "question_text": "The question here",
      "option_a": "First option",
      "option_b": "Second option",
      "option_c": "Third option",
      "option_d": "Fourth option",
      "correct_index": 0,
      "explanation": "Detailed explanation here that teaches the concept",
      "concept": "The main concept being tested"
    }
  ]
}

Where correct_index is:
- 0 for option A
- 1 for option B
- 2 for option C
- 3 for option D

Text to analyze:
${truncatedText}`

    // Call Gemini API
    const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' })

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
      },
    })

    const response = result.response
    let responseText = response.text()

    // Extract JSON if it's wrapped in markdown code blocks (though responseMimeType should handle this)
    const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)\s*```/)
    if (jsonMatch) {
      responseText = jsonMatch[1]
    }

    let parsedResponse
    try {
      parsedResponse = JSON.parse(responseText)
    } catch (parseError) {
      console.error('Failed to parse Gemini response:', responseText)
      return NextResponse.json(
        { error: 'Failed to parse question generation response', rawResponse: responseText.substring(0, 500) },
        { status: 500 }
      )
    }

    // Validate response structure
    const validationResult = QuestionsResponseSchema.safeParse(parsedResponse)
    if (!validationResult.success) {
      console.error('Invalid response structure:', validationResult.error)
      return NextResponse.json(
        { error: 'Invalid question format from Gemini', details: validationResult.error },
        { status: 500 }
      )
    }

    const { questions } = validationResult.data

    // Save questions to database
    const questionsToInsert = questions.map((q) => ({
      book_id: bookId,
      chapter_id: chapterId || null,
      question_text: q.question_text,
      option_a: q.option_a,
      option_b: q.option_b,
      option_c: q.option_c,
      option_d: q.option_d,
      correct_index: q.correct_index,
      explanation: q.explanation,
      concept: q.concept || null,
    }))

    const { data: savedQuestions, error: saveError } = await supabase
      .from('questions')
      .insert(questionsToInsert)
      .select()

    if (saveError) {
      console.error('Error saving questions:', saveError)
      return NextResponse.json({ error: 'Failed to save questions to database' }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      questions: savedQuestions,
      count: savedQuestions?.length || 0,
    })
  } catch (error: any) {
    console.error('Question generation error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to generate questions' },
      { status: 500 }
    )
  }
}

