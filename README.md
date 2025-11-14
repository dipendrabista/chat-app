# Modern Chat Application

A production-ready React chat application UI built with Next.js, Tailwind CSS, and shadcn/ui components.

## Features

- 🎨 Modern, clean UI design
- 🌓 Light/Dark mode toggle with persistence
- 📱 Fully responsive design
- 💬 Real-time messaging ready
- 🎭 Smooth animations with Framer Motion
- 🔍 Search functionality
- 📎 File attachment support
- 😊 Emoji picker
- ✅ Typing indicators
- 👤 Online/Offline status
- 📌 Pinned chats
- ✅ Read receipts (✓✓)
- ❤️ Message reactions

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **Framer Motion** - Animations
- **Radix UI** - Accessible components
- **Lucide React** - Icons

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Setup

Copy `.env.local.example` to `.env.local` and configure your API endpoints:

```bash
cp .env.local.example .env.local
```

#### 2.1. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable Google+ API
4. Go to **Credentials** → **Create Credentials** → **OAuth client ID**
5. Configure the OAuth consent screen:
   - User Type: External
   - App name: Your Chat App
   - Support email: Your email
   - Authorized domains: Add your domain (localhost for development)
6. Create OAuth 2.0 Client ID:
   - Application type: Web application
   - Name: Chat App
   - Authorized JavaScript origins: `http://localhost:3001`
   - Authorized redirect URIs: `http://localhost:3001/api/auth/callback/google`
7. Copy the Client ID and Client Secret

#### 2.2. Generate NextAuth Secret

```bash
openssl rand -base64 32
```

#### 2.3. Update `.env.local`:

```env
# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3001
NEXTAUTH_SECRET=your-generated-secret-here

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret

# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000/api
NEXT_PUBLIC_WS_URL=ws://localhost:3000

# Development Mode - Enable mock data fallback
NEXT_PUBLIC_USE_MOCK_DATA=true
```

**Note:** If you don't have a backend running yet, set `NEXT_PUBLIC_USE_MOCK_DATA=true` to use mock data for development.

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

### Development Mode (Without Backend)

If you want to test the UI without a backend, the app will automatically:
- Use mock user data
- Use mock chats and messages
- Skip WebSocket connection
- Show a warning in console

This allows you to develop and test the UI independently of backend availability.

## Backend Integration

### API Endpoints Required

The application expects the following API endpoints:

#### Chats
- `GET /api/chats` - Get all chats
- `GET /api/chats/:id` - Get chat details
- `POST /api/chats` - Create new chat
- `DELETE /api/chats/:id` - Delete chat
- `GET /api/chats/search?q=query` - Search chats

#### Messages
- `GET /api/chats/:id/messages?cursor=&limit=50` - Get messages (paginated)
- `POST /api/chats/:id/messages` - Send message
- `POST /api/chats/:id/messages/read` - Mark messages as read
- `POST /api/chats/:id/messages/:messageId/reactions` - Add reaction
- `DELETE /api/chats/:id/messages/:messageId/reactions/:reaction` - Remove reaction

#### User
- `GET /api/user/me` - Get current user info

### WebSocket Events

If using WebSocket for real-time updates:

#### Client → Server
- `typing` - Send typing indicator
- `readReceipt` - Send read receipt
- `reaction` - Send reaction

#### Server → Client
- `message` - New message received
- `typing` - Typing indicator update
- `readReceipt` - Read receipt update
- `reaction` - Reaction update
- `userOnline` - User online status update

### Response Formats

#### Chat
```typescript
{
  id: string;
  name: string;
  avatar?: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount?: number;
  isOnline: boolean;
  isTyping?: boolean;
  isPinned?: boolean;
}
```

#### Message
```typescript
{
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  content: string;
  timestamp: Date;
  isRead?: boolean;
  readBy?: string[];
  attachments?: Attachment[];
  reactions?: Reaction[];
}
```

## Project Structure

```
chat-app/
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── chat/
│   │   ├── ChatSidebar.tsx
│   │   ├── ChatHeader.tsx
│   │   ├── ChatWindow.tsx
│   │   ├── MessageInput.tsx
│   │   ├── TypingIndicator.tsx
│   │   └── MessageReactions.tsx
│   ├── providers/
│   │   └── ThemeProvider.tsx
│   └── ui/
├── contexts/
│   └── ThemeContext.tsx
├── hooks/
│   ├── useChats.ts
│   ├── useChatMessages.ts
│   ├── useSendMessage.ts
│   ├── useSocket.ts
│   └── useUser.ts
├── lib/
│   ├── api/
│   │   └── chat.ts
│   ├── dateUtils.ts
│   └── utils.ts
└── types/
    └── chat.ts
```

## Customization

1. **API Configuration**: Update `lib/api/chat.ts` with your backend endpoints
2. **WebSocket**: Configure `hooks/useSocket.ts` for your WebSocket implementation
3. **Theme**: Customize colors in `app/globals.css`
4. **Components**: Modify components in `components/chat/` for your needs

## Production Deployment

1. Set production API URLs in environment variables
2. Build the application:
   ```bash
   npm run build
   ```
3. Start the production server:
   ```bash
   npm start
   ```

## License

MIT
