# Database Setup Instructions

If you're seeing "Failed to save book to database" error, you need to set up your Supabase database schema first.

## Quick Setup Steps

### 1. Open Supabase SQL Editor

1. Go to your Supabase project: https://app.supabase.com
2. Select your project (`wrppylqvbqdqkxfwnep`)
3. Click on **SQL Editor** in the left sidebar

### 2. Run the Schema

1. In the SQL Editor, click **New Query**
2. Open the `SUPABASE_SCHEMA.sql` file from this project
3. **Copy ALL the contents** of `SUPABASE_SCHEMA.sql`
4. **Paste it into the SQL Editor**
5. Click **Run** (or press `Cmd+Enter` on Mac / `Ctrl+Enter` on Windows)

### 3. Verify Tables Were Created

1. In Supabase, click on **Table Editor** in the left sidebar
2. You should see these tables:
   - ✅ `books`
   - ✅ `chapters`
   - ✅ `questions`
   - ✅ `quiz_sessions`
   - ✅ `question_responses`

### 4. Verify Row Level Security (RLS)

The schema includes policies that allow all operations for now. To verify:

1. Go to **Authentication** → **Policies** in Supabase
2. Make sure policies exist for all tables (or temporarily disable RLS if needed)

## Common Errors

### Error: "relation 'books' does not exist" (Code: 42P01)
**Solution**: Run the `SUPABASE_SCHEMA.sql` file in the SQL Editor

### Error: "permission denied" (Code: 42501)
**Solution**: Check your RLS policies. The schema creates permissive policies, but if you modified them, make sure they allow INSERT operations.

### Error: "column does not exist"
**Solution**: Make sure you ran the complete schema. Try running it again.

## Testing the Connection

After setting up the schema, try uploading a file again. If you still get errors, check:
- Your `.env.local` file has the correct Supabase URL and keys
- Your Supabase project is active (not paused)
- The database is accessible from your IP (should be by default)

