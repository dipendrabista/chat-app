/**
 * Chat API Routes
 * 
 * Handles chat operations: create chat, get chats, send messages
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

// Mock database - Replace with your actual database
const chats: any[] = [];
const messages: any[] = [];

// Get current user from session
async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return null;
  }
  return {
    id: (session.user as any).id || session.user.email,
    name: session.user.name,
    email: session.user.email,
    image: session.user.image,
  };
}

// GET /api/chat - Get all chats for current user
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get chats where current user is a participant
    const userChats = chats.filter(
      (chat) => chat.participants?.includes(user.id) || chat.participants?.includes(user.email)
    );

    // Transform chats to include last message info
    const chatsWithLastMessage = userChats.map((chat) => {
      const chatMessages = messages.filter((msg) => msg.chatId === chat.id);
      const lastMessage = chatMessages[chatMessages.length - 1];

      return {
        id: chat.id,
        name: chat.name || chat.participants?.find((p: string) => p !== user.id && p !== user.email) || 'Unknown',
        avatar: chat.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${chat.name}`,
        lastMessage: lastMessage?.content || 'No messages yet',
        lastMessageTime: lastMessage?.timestamp ? new Date(lastMessage.timestamp).toLocaleTimeString() : '',
        unreadCount: chatMessages.filter((msg) => !msg.isRead && msg.senderId !== user.id).length,
        isOnline: chat.isOnline || false,
        isPinned: chat.isPinned || false,
      };
    });

    return NextResponse.json({ chats: chatsWithLastMessage });
  } catch (error) {
    console.error('Error fetching chats:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/chat - Create a new chat
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { userIds, name } = body;

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return NextResponse.json({ error: 'User IDs required' }, { status: 400 });
    }

    // Create new chat
    const newChat = {
      id: `chat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: name || `Chat ${Date.now()}`,
      participants: [user.id, ...userIds],
      createdAt: new Date().toISOString(),
      isOnline: true,
      isPinned: false,
    };

    chats.push(newChat);

    return NextResponse.json({
      id: newChat.id,
      name: newChat.name,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${newChat.name}`,
      lastMessage: '',
      lastMessageTime: '',
      unreadCount: 0,
      isOnline: true,
      isPinned: false,
    });
  } catch (error) {
    console.error('Error creating chat:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

