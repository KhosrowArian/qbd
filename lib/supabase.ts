import { createClient, SupabaseClient } from '@supabase/supabase-js'

// Helper function to get Supabase client with proper validation
function getSupabaseClient(): SupabaseClient {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables. Please configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your .env.local file.')
  }

  // Log the URL for debugging (without exposing the full key)
  console.log('Connecting to Supabase:', supabaseUrl)

  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false, // Don't persist session on server
      autoRefreshToken: false, // Don't refresh tokens on server
    },
    global: {
      // Use fetch with better error handling for server-side
      fetch: async (url, options = {}) => {
        try {
          // Correctly merge headers using Headers API
          const headers = new Headers(options?.headers)

          if (!headers.has('apikey')) {
            headers.set('apikey', supabaseAnonKey)
          }
          if (!headers.has('Authorization')) {
            headers.set('Authorization', `Bearer ${supabaseAnonKey}`)
          }
          headers.set('User-Agent', 'quiz-app-server')

          const response = await fetch(url, {
            ...options,
            headers,
          })

          return response
        } catch (error: any) {
          console.error('Supabase fetch error:', {
            url,
            error: error.message,
            cause: error.cause?.message,
            code: error.code,
          })
          throw error
        }
      },
    },
  })
}

// Export a function that returns the client (for server-side usage)
export function getSupabase() {
  return getSupabaseClient()
}

// Export client directly (will be created lazily)
let supabaseInstance: SupabaseClient | null = null
export const supabase = new Proxy({} as SupabaseClient, {
  get(target, prop) {
    if (!supabaseInstance) {
      supabaseInstance = getSupabaseClient()
    }
    return (supabaseInstance as any)[prop]
  },
})

// Helper function to validate Supabase config at runtime
export function validateSupabaseConfig() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    throw new Error('Missing Supabase environment variables. Please configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your .env.local file.')
  }
}

// Database types
export type Book = {
  id: string
  title: string
  author?: string
  filename: string
  file_type: 'pdf' | 'txt'
  upload_date: string
  user_id?: string
  created_at: string
  updated_at: string
}

export type Chapter = {
  id: string
  book_id: string
  title: string
  content?: string
  chapter_number?: number
  created_at: string
  updated_at: string
}

export type Question = {
  id: string
  book_id: string
  chapter_id?: string
  question_text: string
  option_a: string
  option_b: string
  option_c: string
  option_d: string
  correct_index: number // 0=A, 1=B, 2=C, 3=D
  explanation: string
  concept?: string
  created_at: string
  updated_at: string
}

export type QuizSession = {
  id: string
  book_id: string
  user_id?: string
  score: number
  total_questions: number
  completed: boolean
  started_at: string
  completed_at?: string
  created_at: string
}

