# Database Setup Instructions

## Step 1: Run SQL Migration

1. Go to your Supabase project dashboard: https://yzqthyftymvzkeiodqcm.supabase.co
2. Navigate to **SQL Editor** in the left sidebar
3. Click **New Query**
4. Copy the entire contents of `migrations/001_initial_schema.sql`
5. Paste it into the SQL Editor
6. Click **Run** (or press Ctrl+Enter)

This will create all necessary tables, indexes, triggers, and RLS policies.

## Step 2: Verify Tables

After running the migration, verify that these tables were created:
- `users`
- `brands`
- `categories`
- `products`
- `requests`
- `request_status_history`
- `contact_inquiries`
- `notifications`
- `settings`
- `activities`

You can check in Supabase Dashboard → Table Editor.

## Step 3: Create Admin User

After the tables are created, run the admin creation script:

```bash
cd backend
node scripts/createAdmin.js
```

This will create an admin user with:
- Email: `admin@oglasheabutter.com`
- Password: `#Cimon$1234321`

## Step 4: Update Frontend .env

Update your frontend `.env` file with the new Supabase credentials:

```
REACT_APP_SUPABASE_URL=https://yzqthyftymvzkeiodqcm.supabase.co
REACT_APP_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl6cXRoeWZ0eW12emtlaW9kcWNtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI4ODYxNjcsImV4cCI6MjA3ODQ2MjE2N30.2WgnN-H3Q5-1ZAbtmaWB7XEDpQQL3v_cuxqGPH1RMYY
```

## Troubleshooting

### If you get "relation already exists" errors:
- Drop existing tables first, or modify the migration to use `CREATE TABLE IF NOT EXISTS`

### If RLS policies cause issues:
- The backend uses service role key which bypasses RLS
- Frontend uses anon key which respects RLS policies
- Adjust policies in Supabase Dashboard → Authentication → Policies if needed

### If PostgREST cache issues:
- The migration includes `NOTIFY pgrst, 'reload schema';` at the end
- If needed, manually reload: Supabase Dashboard → API → Reload Schema

