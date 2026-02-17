# Smart Bookmark App

## Project Overview
A secure, real-time bookmark management application built with Next.js App Router and Supabase. Users can authenticate via Google OAuth, manage their private bookmarks, and see updates instantly across devices.

## Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Database**: Supabase (Postgres)
- **Auth**: Supabase Auth (Google OAuth)
- **Styling**: Tailwind CSS + Lucide React
- **Hosting**: Vercel

## Setup Instructions

### 1. Clone & Install
```bash
git clone <repo_url>
cd smart-bookmark-app
npm install
```

### 2. Configure Supabase
1. Create a new project at [Supabase](https://supabase.com).
2. Go to `Authentication -> Providers` and enable **Google**.
   - You will need Client ID and Secret from Google Cloud Console.
   - Add `https://<your-project>.supabase.co/auth/v1/callback` as a redirect URI in Google.
3. go to `SQL Editor` and run the contents of `supabase/schema.sql`.
   - This creates the `bookmarks` table and enables RLS policies.

### 3. Environment Variables
Create a file named `.env.local` in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Run Locally
```bash
npm run dev
```

## Architecture & Decisions

### Database & Security
- **RLS (Row Level Security)**: Data isolation is enforced at the database level. Policies ensure users can only access their own rows (`auth.uid() = user_id`).
- **Realtime**: We use Supabase Realtime to subscribe to changes on the `bookmarks` table. Due to RLS, users only receive events for their own data.

### Frontend
- **Server Components**: Used for initial data fetching and layout structure to improve performance.
- **Client Components**: Used for interactive elements (Drag & Drop, Forms, Realtime listeners).
- **Authentication**: Handled via `@supabase/ssr` to ensure secure cookie-based session management compatible with Next.js Server Actions.

### Problems & Solutions
- **Realtime Duplicate Events**: React `useEffect` can sometimes trigger double subscriptions. We use a cleanup function to ensure only one active subscription per component.
- **Auth State Persistence**: The standard SPA client doesn't work well with Next.js SSR. We use `@supabase/ssr` to manage cookies correctly between client and server.

## Deployment
1. Push code to GitHub.
2. Import project into Vercel.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to Vercel Environment Variables.
4. Deploy!

