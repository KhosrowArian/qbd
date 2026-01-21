# Setup Guide

Follow these steps to get the Quiz App up and running.

## Prerequisites

- Node.js 20+ installed
- A Supabase account (free tier works)
- An Anthropic API key

## Step-by-Step Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. **Create a Supabase Account**
   - Go to [supabase.com](https://supabase.com)
   - Sign up for a free account
   - Create a new project

2. **Run the Database Schema**
   - In your Supabase project, go to the SQL Editor
   - Open the `SUPABASE_SCHEMA.sql` file from this project
   - Copy the entire contents
   - Paste it into the SQL Editor
   - Click "Run" to execute the schema

3. **Get Your API Keys**
   - Go to Project Settings > API
   - Copy your **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - Copy your **anon/public key** (long string starting with `eyJ...`)

### 3. Get Anthropic API Key

1. **Create an Anthropic Account**
   - Go to [console.anthropic.com](https://console.anthropic.com)
   - Sign up for an account
   - Add credits to your account (required for API usage)

2. **Create an API Key**
   - Navigate to API Keys section
   - Click "Create Key"
   - Give it a name (e.g., "Quiz App")
   - Copy the key (you won't be able to see it again!)

### 4. Configure Environment Variables

Create a file named `.env.local` in the root directory of this project:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# Anthropic Claude API Key
ANTHROPIC_API_KEY=your-anthropic-api-key-here
```

**Important**: Never commit `.env.local` to git! It's already in `.gitignore`.

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Test the App

1. Click "Choose File" and select a PDF or text file
2. Click "Upload & Generate Questions"
3. Wait for the upload and question generation (this may take 30-60 seconds)
4. Start answering questions!

## Troubleshooting

### "Missing Supabase environment variables"
- Make sure `.env.local` exists in the root directory
- Verify the variable names match exactly (including `NEXT_PUBLIC_` prefix)
- Restart your development server after creating/updating `.env.local`

### "Anthropic API key not configured"
- Check that `ANTHROPIC_API_KEY` is set in `.env.local`
- Make sure there are no extra spaces or quotes
- Restart your development server

### "No chapters found for this book"
- This means the upload succeeded but no chapter was created
- Check the Supabase dashboard > Table Editor > chapters
- Verify the upload created a book entry

### Question generation fails
- Check your Anthropic API key has credits
- Verify the file content was extracted successfully
- Check the browser console for detailed error messages

## Next Steps

- Read the [README.md](./README.md) for more information
- Check out the project structure
- Customize the question generation prompt in `app/api/generate-questions/route.ts`

