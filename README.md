# ProChat

Real-time chat application built with Next.js, MongoDB, and Socket.io.

## Tech Stack

- **Next.js**
- **TypeScript**
- **MongoDB** + **Mongoose**
- **Socket.io** — real-time messaging
- **Tailwind CSS**

## Features

- JWT-based auth (signup / login / logout)
- One-on-one conversations
- Real-time messaging via Socket.IO
- Optimistic message delivery in the active conversation
- Typing indicators for active chats
- Context-aware notifications:
  - Active-conversation messages append directly to the chat
  - Inactive messages show toast and desktop notifications
- Online presence indicators
- Emoji selection for user profiles
- Recent conversations and live user search
- Slate & Indigo dark/light mode (system preference)
- Search users and conversations
- MongoDB-backed message persistence

## Recent Updates

- Added live typing indicators with automatic inactivity timeout
- Added real-time delivery of incoming messages to the currently open conversation
- Prevented duplicate notifications while viewing the conversation receiving a message
- Added toast and browser desktop notifications for inactive conversations
- Added active-conversation and online-presence state to the conversation sidebar
- Added optimistic message rendering before Socket.IO/database processing finishes

![Login page](/screenshots/login.png)

![Chat](/screenshots/chat.png)

![User list](/screenshots/users.png)

## Setup

1. Clone and install dependencies:

```bash
pnpm install
```

2. Create a `.env` file:

```
MONGO_DB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret
HOST=localhost
PORT=3000
NEXT_PUBLIC_SOCKET_SERVER_URL=http://localhost:3000
CORS_ORIGIN=http://localhost:3000
```

3. Start the dev server:

```bash
pnpm dev
```

The custom Node server runs Next.js and Socket.IO together at `http://localhost:3000`.

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Development server |
| `pnpm build` | Production build |
| `pnpm start` | Production server |
| `pnpm lint` | Run ESLint |

## Project Structure

```
app/
  auth/login/       — Login page
  auth/signup/      — Signup page (emoji picker)
  conversation/     — Chat conversation page
  data/             — Emoji data
  lib/              — Auth, DB, models, helpers
  actions/          — Server actions
  ui/               — React components
server.ts           — Custom HTTP server (Next.js + Socket.io)
server/socket/      — Socket.IO setup and message persistence
```
