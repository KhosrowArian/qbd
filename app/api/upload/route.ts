import { NextRequest, NextResponse } from 'next/server'
import { getSupabase, validateSupabaseConfig } from '@/lib/supabase'

export const maxDuration = 60 // Allow up to 60 seconds for processing

export async function POST(request: NextRequest) {
  try {
    validateSupabaseConfig()
    const formData = await request.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Validate file type
    const fileType = file.name.endsWith('.pdf') ? 'pdf' : file.name.endsWith('.txt') ? 'txt' : null
    if (!fileType) {
      return NextResponse.json({ error: 'Invalid file type. Please upload a PDF or TXT file.' }, { status: 400 })
    }

    // Read file content
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    let textContent: string

    if (fileType === 'pdf') {
      // Parse PDF using dynamic import for compatibility
      // Disable PDF.js workers to avoid Next.js issues
      // This must be set before importing pdf-parse
      if (!process.env.PDFJS_DISABLE_WORKER) {
        process.env.PDFJS_DISABLE_WORKER = 'true'
      }
      
      const pdfParseModule = await import('pdf-parse')
      // Use the PDFParse class from v2 API
      const { PDFParse } = pdfParseModule
      // Create parser - workers are disabled via environment variable
      const parser = new PDFParse({ 
        data: buffer,
      })
      const result = await parser.getText()
      textContent = result.text
    } else {
      // Read text file
      textContent = buffer.toString('utf-8')
    }

    if (!textContent || textContent.trim().length === 0) {
      return NextResponse.json({ error: 'File appears to be empty or could not be parsed.' }, { status: 400 })
    }

    // Extract title from filename (remove extension)
    const title = file.name.replace(/\.[^/.]+$/, '')

    // Save book to database
    const supabase = getSupabase()
    console.log('Attempting to insert book into database...')
    
    let book
    try {
      const { data: bookData, error: bookError } = await supabase
        .from('books')
        .insert({
          title,
          filename: file.name,
          file_type: fileType,
        })
        .select()
        .single()

      if (bookError) {
        console.error('Error saving book:', bookError)
        // Provide more detailed error information
        const errorMessage = bookError.message || 'Unknown database error'
        const errorHint = bookError.code === '42P01' 
          ? ' The "books" table does not exist. Please run the SUPABASE_SCHEMA.sql file in your Supabase SQL Editor.'
          : bookError.code === '42501'
          ? ' Permission denied. Please check your Row Level Security (RLS) policies in Supabase.'
          : ''
        
        return NextResponse.json({ 
          error: 'Failed to save book to database',
          details: errorMessage,
          hint: errorHint,
          code: bookError.code
        }, { status: 500 })
      }

      if (!bookData) {
        throw new Error('Book was not created - no data returned from database')
      }
      
      book = bookData
    } catch (dbError: any) {
      console.error('Database connection error:', dbError)
      // Handle fetch failed errors specifically
      if (dbError.message?.includes('fetch failed') || dbError.cause) {
        return NextResponse.json({
          error: 'Failed to connect to database',
          details: dbError.message || 'Network error connecting to Supabase',
          hint: 'Check that your Supabase project is active and the URL in .env.local is correct. Also verify your internet connection. If your Supabase project is paused, unpause it in the Supabase dashboard.',
          cause: dbError.cause?.message || undefined
        }, { status: 500 })
      }
      throw dbError // Re-throw if it's a different error
    }

    // For now, we'll create a single "chapter" with all the content
    // Later you can enhance this to split by chapters
    const { data: chapter, error: chapterError } = await supabase
      .from('chapters')
      .insert({
        book_id: book.id,
        title: 'Full Book',
        content: textContent,
        chapter_number: 1,
      })
      .select()
      .single()

    if (chapterError) {
      console.error('Error saving chapter:', chapterError)
      // Continue anyway - we can still generate questions without chapters
    }

    return NextResponse.json({
      success: true,
      book: {
        id: book.id,
        title: book.title,
        filename: book.filename,
      },
      chapter: chapter ? { id: chapter.id } : null,
      textLength: textContent.length,
    })
  } catch (error: any) {
    console.error('Upload error:', error)
    
    // Provide detailed error information
    const errorMessage = error.message || 'Unknown error occurred'
    const errorStack = process.env.NODE_ENV === 'development' ? error.stack : undefined
    
    // Check for specific error types
    let hint = ''
    if (error.message?.includes('Missing Supabase environment variables')) {
      hint = 'Please check your .env.local file has NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY set correctly.'
    } else if (error.message?.includes('books') || error.message?.includes('42P01')) {
      hint = 'The "books" table does not exist. Please run the SUPABASE_SCHEMA.sql file in your Supabase SQL Editor.'
    } else if (error.message?.includes('permission') || error.message?.includes('42501')) {
      hint = 'Permission denied. Check your Row Level Security (RLS) policies in Supabase.'
    }
    
    return NextResponse.json(
      { 
        error: 'Failed to process file',
        details: errorMessage,
        hint,
        ...(errorStack && { stack: errorStack })
      },
      { status: 500 }
    )
  }
}

