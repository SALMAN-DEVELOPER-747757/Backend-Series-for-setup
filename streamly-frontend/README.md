# Streamly Frontend

A React + Vite frontend for the supplied Node/Express/MongoDB video-sharing backend.

## Requirements
- Node.js 18+
- Your backend running locally on port 8000
- MongoDB Atlas and Cloudinary configured by the backend

## Setup
```bash
npm install
```
Copy `.env.example` to `.env` (or create `.env`) and set:
```env
VITE_API_URL=http://localhost:8000/api/v1
```
Start the backend, then run:
```bash
npm run dev
```
Open http://localhost:5173

Create a production build:
```bash
npm run build
npm run preview
```

## Implemented screens
- Home feed and search
- Register / login / logout
- Video watch page, comments, video likes and save-to-playlist
- Video upload with thumbnail
- Creator dashboard (stats, publish/unpublish, delete)
- Profile details and avatar / cover update
- Channel profile and subscribe/unsubscribe
- Watch history and liked videos
- Playlist listing, creation and detail
- Community tweets listing, create and delete

## Backend API mapping
Uses `/api/v1` and the route mounts from your supplied `src/app.js`:
`/users`, `/videos`, `/comments`, `/tweets`, `/likes`, `/playlist`, `/subscriptions`, `/dashboard`.

## Important integration notes
1. Your Postman collection only includes user register/login/logout/history/channel-profile examples. The other API calls are mapped from the supplied Express route files.
2. Your user channel profile route is protected by `verifyJWT`; users must sign in to view it.
3. Login returns an `accessToken`; this frontend sends it as `Authorization: Bearer ...`.
4. Your backend currently sets auth cookies with `secure: true`. Local HTTP development generally will not store secure cookies, so this frontend relies on the returned Bearer access token. Refresh-token auto-renewal is intentionally not enabled because the supplied `refreshAccessToken` controller destructures `newRefreshToken`, while the token generator returns `refreshToken`. Fix that backend mismatch before relying on refresh sessions.
5. The video list endpoint accepts a `userId` filter in the controller; verify whether it expects a MongoDB user ID rather than a username before relying on channel video filtering.
6. The frontend is structured against the source supplied, but must be tested against your running backend. Existing backend issues, CORS settings, media upload limits, Cloudinary configuration, and endpoint response differences can still affect runtime behavior.
7. For production, use HTTPS, review token storage strategy, validate file size/type server-side, add a global JSON error handler, and test every protected route.
