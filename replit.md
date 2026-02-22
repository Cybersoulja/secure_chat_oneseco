# Wavelink - Real-time WebSocket Chat

## Overview
Wavelink is a secure, real-time chat application built with WebSockets. It provides authenticated chat spaces with channels, user presence, and message history. Users authenticate via Replit Auth (OpenID Connect).

## Architecture
- **Frontend**: React + TypeScript, Vite, Tailwind CSS, Shadcn UI, wouter routing
- **Backend**: Express.js, WebSocket (ws), PostgreSQL with Drizzle ORM
- **Auth**: Replit Auth (OIDC) via passport + express-session
- **Real-time**: Native WebSocket for messaging and presence

## Key Files
- `shared/schema.ts` - Database models (users, sessions, channels, channelMembers, messages)
- `shared/models/auth.ts` - Auth-specific user/session models
- `server/routes.ts` - REST API endpoints + auth setup
- `server/websocket.ts` - WebSocket server for real-time messaging
- `server/storage.ts` - Database storage layer (DatabaseStorage)
- `server/seed.ts` - Seeds default channels (general, random, ideas)
- `client/src/pages/landing.tsx` - Landing page for unauthenticated users
- `client/src/pages/chat.tsx` - Main chat interface (authenticated)
- `client/src/hooks/use-websocket.ts` - WebSocket client hook
- `client/src/hooks/use-auth.ts` - Authentication state hook
- `client/src/components/app-sidebar.tsx` - Channel list sidebar
- `client/src/components/chat-view.tsx` - Chat messages view
- `client/src/components/message-list.tsx` - Message list with date separators
- `client/src/components/message-input.tsx` - Message composition input

## WebSocket Protocol
Messages are JSON with `type` field:
- Client sends: `join_channel`, `send_message`
- Server sends: `message`, `history`, `presence`, `error`

## API Endpoints
- `GET /api/channels` - List all channels
- `POST /api/channels` - Create a channel
- `GET /api/channels/:id/members` - Get channel members
- `GET /api/auth/user` - Get current user
- `GET /api/login` - Start login flow
- `GET /api/logout` - Logout

## Running
- `npm run dev` starts the Express + Vite dev server on port 5000
- `npm run db:push` pushes schema to PostgreSQL
