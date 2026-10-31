# XClone - Twitter/X Clone

A full-stack Twitter/X clone built with the MERN stack and TypeScript.

## Tech Stack

### Backend
- **Node.js** + **Express** + **TypeScript**
- **MongoDB** + **Mongoose**
- **JWT** authentication + **Google OAuth** (passport-google-oauth20)
- **Multer** for image uploads

### Frontend
- **React** + **TypeScript** + **Vite**
- **Tailwind CSS** (dark mode)
- **Zustand** for state management
- **React Router DOM** for routing
- **Axios** for API calls
- **React Hook Form** for forms
- **Lucide React** for icons

## Features

- ✅ JWT authentication (register/login)
- ✅ Google OAuth login
- ✅ Tweet creation with image upload
- ✅ Like / Unlike tweets
- ✅ Retweet / Undo retweet
- ✅ Reply to tweets
- ✅ Follow / Unfollow users
- ✅ User profiles with tweets & likes tabs
- ✅ Notifications (likes, retweets, follows, replies)
- ✅ Search users and tweets
- ✅ Edit profile (avatar, cover image, bio, location, website)
- ✅ Dark/Light mode toggle
- ✅ Responsive layout

## Setup

### Prerequisites
- Node.js 18+
- MongoDB running locally on `mongodb://localhost:27017`

### Backend
```bash
cd server
npm install
# Copy .env.example to .env and configure
npm run dev
```

### Frontend
```bash
cd client
npm install
npm run dev
```

### Environment Variables (server/.env)
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/xclone
JWT_SECRET=supersecretjwtkey123456789xclone
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
CLIENT_URL=http://localhost:5173
```

## Project Structure

```
app/
├── server/                 # Express API
│   └── src/
│       ├── controllers/    # Route handlers
│       ├── middleware/     # Auth, upload
│       ├── models/         # Mongoose schemas
│       ├── routes/         # API routes
│       ├── utils/          # Helpers
│       └── index.ts        # Entry point
└── client/                 # React Vite app
    └── src/
        ├── api/            # Axios instance
        ├── components/     # Reusable UI components
        ├── pages/          # Page components
        ├── store/          # Zustand stores
        └── types/          # TypeScript types
```
