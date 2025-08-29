# Real-Time Chat Application - MVP Implementation

## Core Features
1. User authentication (sign up, login, logout)
2. Real-time messaging between users
3. Friend system (add/remove friends)
4. Online/offline status indicators
5. Message history and persistence
6. Group chat rooms
7. User profiles with avatars
8. Responsive modern UI

## Files to Create/Modify
1. `src/pages/Index.tsx` - Main chat interface with authentication
2. `src/components/AuthForm.tsx` - Login/signup form
3. `src/components/ChatRoom.tsx` - Main chat room component
4. `src/components/MessageList.tsx` - Message display component
5. `src/components/UserList.tsx` - Online users and friends list
6. `src/components/UserProfile.tsx` - User profile component
7. `src/lib/supabase.ts` - Supabase client and database functions
8. `src/lib/auth.ts` - Authentication utilities
9. `index.html` - Update title and meta tags

## Database Schema (Supabase)
- users: id, email, username, avatar_url, status, created_at
- messages: id, user_id, content, room_id, created_at
- rooms: id, name, type (direct/group), created_at
- room_members: room_id, user_id, joined_at
- friendships: user_id, friend_id, status, created_at

## Implementation Strategy
- Use Supabase Auth for user management
- Real-time subscriptions for live messaging
- Clean, modern UI with smooth animations
- Mobile-responsive design
- Focus on core functionality first