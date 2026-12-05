# FixItBro

A web app that connects clients with local repair technicians. Clients can find and hire workers, track job status in real time and leave reviews. Workers manage their jobs and upload documents, and admins have their own dashboard.

![FixItBro screenshot](docs/home_screenshot.png)

## Features
- Client and worker sign-up / login (Firebase Authentication)
- Hire Worker page with technician filter
- Real-time active-worker tracking and job status updates (Firestore)
- Chat between clients and workers
- Reviews and ratings
- Worker document upload (Firebase Storage, per-user access rules)
- Admin dashboard

## Tech stack
React, TypeScript, Vite, Tailwind CSS, Firebase (Auth, Firestore, Storage), Vercel

## Status
Academic team project (May–Jul 2025). Working: client and worker sign-up/login, the Hire Worker page and real-time job tracking. Not finished: chat and online payments.

## Run locally
1. Install dependencies:
   ```
   npm install
   ```
2. Create a `.env` file with your own Firebase project settings:
   ```
   VITE_FIREBASE_API_KEY=
   VITE_FIREBASE_AUTH_DOMAIN=
   VITE_FIREBASE_PROJECT_ID=
   VITE_FIREBASE_STORAGE_BUCKET=
   VITE_FIREBASE_MESSAGING_SENDER_ID=
   VITE_FIREBASE_APP_ID=
   ```
3. Start the dev server:
   ```
   npm run dev
   ```

## Team
Built by students at USTP – Cagayan de Oro.