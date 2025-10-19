# Tap Finger

A Farcaster mini-app game where users tap to earn points and convert them to onchain records on Base network.

## Features

- Farcaster authentication required
- Tap to earn points
- Upgrade system to increase points per tap
- Convert offchain points to onchain records on Base
- Real-time leaderboard
- Progress tracking with Supabase

## Tech Stack

- React + TypeScript
- Vite
- Tailwind CSS
- Farcaster Frame SDK
- Supabase (Database & Auth)
- Base Network (for onchain conversions)

## Environment Variables

Required environment variables in `.env`:

```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Development

```bash
npm install
npm run dev
```

## Deploy to Vercel

1. Install Vercel CLI: `npm i -g vercel`
2. Login: `vercel login`
3. Deploy: `vercel --prod`

Or use the Vercel dashboard:
1. Import your Git repository
2. Add environment variables
3. Deploy

## Database Setup

The app uses Supabase with the following tables:
- `users` - User profiles and game state
- `upgrades` - Available upgrades
- `user_upgrades` - Purchased upgrades
- `onchain_conversions` - Conversion history

Migrations are in `supabase/migrations/`.
