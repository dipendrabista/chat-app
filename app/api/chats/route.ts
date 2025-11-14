/**
 * Chats API Route
 * 
 * Handles chat operations: create chat, get chats
 * Uses in-memory store (replace with database in production)
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import { getUser, getUserByEmail, addUser } from '@/lib/users-store';
import { userDb } from '@/lib/db';

// In-memory store for chats (replace with database)
const chatsStore = new Map<string, any>();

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

// GET /api/chats - Get all chats for current user
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get all chats where current user is a participant
    const userChats = Array.from(chatsStore.values()).filter((chat) =>
      chat.participants?.some((p: string) => p === user.id || p === user.email)
    );

    // Transform chats to include participant names and last message info
    const chatsWithDetails = userChats.map((chat) => {
      // Get other participants (not current user)
      const otherParticipants = chat.participants?.filter(
        (p: string) => p !== user.id && p !== user.email
      ) || [];

      // Get participant names from users store
      const participantNames = otherParticipants
        .map((p: string) => {
          const participantUser = getUser(p);
          return participantUser?.name || p;
        })
        .filter(Boolean);

      // Generate chat name
      const chatName = chat.name || participantNames.join(', ') || 'Unknown';

      return {
        id: chat.id,
        name: chatName,
        avatar: chat.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(chatName)}`,
        lastMessage: chat.lastMessage || 'No messages yet',
        lastMessageTime: chat.lastMessageTime || '',
        unreadCount: chat.unreadCount || 0,
        isOnline: chat.isOnline || false,
        isPinned: chat.isPinned || false,
        participants: chat.participants || [],
      };
    });

    return NextResponse.json({ chats: chatsWithDetails });
  } catch (error) {
    console.error('Error fetching chats:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/chats - Create a new chat
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { userIds, name } = body;

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return NextResponse.json({ error: 'User IDs are required' }, { status: 400 });
    }

    // Validate and ensure all participants exist
    // Check both by ID and email, create if doesn't exist
    const allParticipants = [...new Set([user.id, ...userIds])];
    const validatedParticipants: string[] = [];
    
    for (const participantId of allParticipants) {
      // Try to get user by ID first
      let participantUser = getUser(participantId);
      
      // If not found by ID, try by email
      if (!participantUser && participantId.includes('@')) {
        participantUser = getUserByEmail(participantId);
      }
      
      // If still not found, check database/store
      if (!participantUser) {
        try {
          const dbUser = await userDb.getByEmail(participantId);
          if (dbUser) {
            // Add to users store
            addUser({
              id: dbUser.id,
              name: dbUser.name,
              email: dbUser.email,
              avatar: dbUser.avatar,
              status: dbUser.status,
            });
            participantUser = dbUser;
          }
        } catch (error) {
          // Ignore database errors
        }
      }
      
      // If user exists, add to participants
      if (participantUser) {
        validatedParticipants.push(participantUser.id || participantUser.email);
      } else if (participantId === user.id || participantId === user.email) {
        // Current user is always valid
        validatedParticipants.push(participantId);
      }
    }

    if (validatedParticipants.length < 2) {
      return NextResponse.json({ error: 'At least one valid participant required' }, { status: 400 });
    }

    // Get participant names for chat name (exclude current user)
    const otherParticipantIds = validatedParticipants.filter((id) => id !== user.id && id !== user.email);
    const participantNames = otherParticipantIds
      .map((id: string) => {
        let participantUser = getUser(id);
        if (!participantUser) {
          participantUser = getUserByEmail(id);
        }
        return participantUser?.name || id;
      })
      .filter(Boolean);

    // Generate chat name
    const chatName = name || participantNames.join(', ') || `Chat ${Date.now()}`;

    // Create new chat
    const newChat = {
      id: `chat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: chatName,
      participants: validatedParticipants,
      createdAt: new Date().toISOString(),
      lastMessage: 'No messages yet',
      lastMessageTime: '',
      unreadCount: 0,
      isOnline: true,
      isPinned: false,
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(chatName)}`,
    };

    chatsStore.set(newChat.id, newChat);

    // Return chat in the format expected by the frontend
    const chatResponse = {
      id: newChat.id,
      name: newChat.name,
      avatar: newChat.avatar,
      lastMessage: newChat.lastMessage,
      lastMessageTime: newChat.lastMessageTime,
      unreadCount: newChat.unreadCount,
      isOnline: newChat.isOnline,
      isPinned: newChat.isPinned,
      participants: newChat.participants,
    };

    return NextResponse.json({ chat: chatResponse }, { status: 201 });
  } catch (error) {
    console.error('Error creating chat:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

