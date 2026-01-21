import { NextResponse } from 'next/server'
import { getSupabase, validateSupabaseConfig } from '@/lib/supabase'

export async function GET() {
  try {
    validateSupabaseConfig()
    const supabase = getSupabase()

    // Test if we can connect and query the books table
    const { data, error } = await supabase
      .from('books')
      .select('count')
      .limit(1)

    if (error) {
      return NextResponse.json({
        success: false,
        error: error.message,
        code: error.code,
        hint: error.code === '42P01' 
          ? 'The "books" table does not exist. Please run SUPABASE_SCHEMA.sql in your Supabase SQL Editor.'
          : error.code === '42501'
          ? 'Permission denied. Check your Row Level Security (RLS) policies in Supabase.'
          : 'Check your Supabase connection and configuration.',
        details: error
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: 'Database connection successful!',
      tablesExist: true
    })
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.message || 'Unknown error',
      details: error.toString()
    }, { status: 500 })
  }
}

