# Quiz App - Interactive Study Platform

Transform any uploaded book into a comprehensive, interactive study platform. The app uses Claude AI to parse text and automatically generate high-quality multiple-choice questions with detailed explanations for every answer.

## Features

- 📚 **Book Upload**: Support for PDF and text files
- 🤖 **AI Question Generation**: Automatically generates 10 high-quality multiple-choice questions per book using Claude 3.7 Sonnet
- 📝 **Interactive Quiz Interface**: Clean, card-based UI with immediate feedback
- 📊 **Progress Tracking**: Visual progress bar and score tracking
- 💡 **Detailed Explanations**: Learn from each answer with comprehensive explanations

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript
- **UI Components**: Shadcn/UI, Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **AI**: Claude 3.7 Sonnet via Anthropic API
- **File Processing**: pdf-parse for PDF extraction

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Create a [Supabase account](https://supabase.com) and create a new project
2. In your Supabase project, go to the SQL Editor
3. Copy and paste the contents of `SUPABASE_SCHEMA.sql` into the SQL Editor and run it
4. Go to Project Settings > API and copy your:
   - Project URL
   - Anon/Public Key

### 3. Get Anthropic API Key

1. Create an [Anthropic account](https://console.anthropic.com/)
2. Navigate to API Keys section
3. Create a new API key

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
ANTHROPIC_API_KEY=your_anthropic_api_key
```

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── upload/              # File upload endpoint
│   │   └── generate-questions/  # Question generation endpoint
│   ├── page.tsx                 # Main application page
│   └── layout.tsx               # Root layout
├── components/
│   ├── ui/                      # Shadcn UI components
│   ├── FileUpload.tsx           # File upload component
│   └── QuizInterface.tsx        # Quiz interface component
├── lib/
│   ├── supabase.ts              # Supabase client configuration
│   └── utils.ts                 # Utility functions
└── SUPABASE_SCHEMA.sql          # Database schema
```

## Usage

1. **Upload a Book**: Click "Choose File" and select a PDF or text file
2. **Automatic Processing**: The app will:
   - Extract text from the file
   - Save it to the database
   - Generate 10 multiple-choice questions using Claude AI
3. **Take the Quiz**: 
   - Answer each question by clicking an option
   - Click "Submit Answer" to see the explanation
   - Click "Next Question" to continue
4. **Track Progress**: Monitor your score and progress as you go

## Database Schema

The app uses three main tables:

- **books**: Stores uploaded book information
- **chapters**: Organizes book content by chapters
- **questions**: Stores generated questions with options, correct answers, and explanations

See `SUPABASE_SCHEMA.sql` for the complete schema.

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Go to [Vercel](https://vercel.com) and sign in
3. Click "New Project" and import your repository
4. Add your environment variables in the Vercel dashboard
5. Deploy!

The app will automatically deploy on every push to your main branch.

## Future Enhancements

- User authentication and personal question banks
- Chapter-based quiz navigation
- Question difficulty levels
- Study analytics and performance tracking
- Export quiz results
- Support for more file formats (EPUB, DOCX)

## License

MIT

## Support

For issues or questions, please open an issue on GitHub.
