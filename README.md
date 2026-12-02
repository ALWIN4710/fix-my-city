# FIX MY CITY – Smart City Civic Complaint Platform

An AI-powered, bilingual (English / தமிழ்) civic-tech complaint management platform built with **React**, **TypeScript**, **Tailwind CSS**, **Leaflet (OpenStreetMap)**, and **Supabase**.

## Getting Started (Supabase Backend)

1. Run both SQL migrations in your Supabase SQL Editor:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_surveys_and_notifications.sql`
2. Copy `.env.example` to `.env.local` and set:
   ```env
   VITE_SUPABASE_URL=your-supabase-project-url
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   VITE_GEMINI_API_KEY=your-optional-gemini-api-key
   ```
3. *(Optional)* Deploy the notification dispatcher Edge Function:
   ```bash
   supabase functions deploy send-notification
   ```
4. Install dependencies and start the app:
   ```bash
   npm install
   npm run dev
   ```

## Scripts

- `npm run dev` – Start local Vite dev server
- `npm run build` – Typecheck and build production bundle
- `npm run lint` – Run TypeScript compiler checks (`tsc --noEmit`)
- `npm test` – Run Vitest unit tests
