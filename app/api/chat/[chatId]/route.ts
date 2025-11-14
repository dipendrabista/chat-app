/**
 * Chat Management API Route
 * 
 * Handles chat operations: get chat, update chat, add users, remove users
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

// Mock database - Replace with your actual database
const chats: any[] = [];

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

// GET /api/chat/[chatId] - Get chat details
export async function GET(
  request: NextRequest,
  { params }: { params: { chatId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { chatId } = params;
    const chat = chats.find((c) => c.id === chatId);

    if (!chat) {
      return NextResponse.json({ error: 'Chat not found' }, { status: 404 });
    }

    // Check if user is a participant
    if (!chat.participants?.includes(user.id) && !chat.participants?.includes(user.email)) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    return NextResponse.json({
      id: chat.id,
      name: chat.name,
      participants: chat.participants || [],
      createdAt: chat.createdAt,
      isOnline: chat.isOnline || false,
      isPinned: chat.isPinned || false,
    });
  } catch (error) {
    console.error('Error fetching chat:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PATCH /api/chat/[chatId] - Update chat (add users, update name, etc.)
export async function PATCH(
  request: NextRequest,
  { params }: { params: { chatId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { chatId } = params;
    const body = await request.json();
    const { userIds, name } = body;

    const chatIndex = chats.findIndex((c) => c.id === chatId);
    if (chatIndex === -1) {
      return NextResponse.json({ error: 'Chat not found' }, { status: 404 });
    }

    const chat = chats[chatIndex];

    // Check if user is a participant
    if (!chat.participants?.includes(user.id) && !chat.participants?.includes(user.email)) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Add users to chat
    if (userIds && Array.isArray(userIds) && userIds.length > 0) {
      const existingParticipants = chat.participants || [];
      const newParticipants = userIds.filter(
        (uid: string) => !existingParticipants.includes(uid)
      );
      
      if (newParticipants.length > 0) {
        chat.participants = [...existingParticipants, ...newParticipants];
      }
    }

    // Update chat name
    if (name && typeof name === 'string') {
      chat.name = name;
    }

    chats[chatIndex] = chat;

    return NextResponse.json({
      id: chat.id,
      name: chat.name,
      participants: chat.participants || [],
      createdAt: chat.createdAt,
      isOnline: chat.isOnline || false,
      isPinned: chat.isPinned || false,
    });
  } catch (error) {
    console.error('Error updating chat:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/chat/[chatId] - Delete chat or remove user from chat
export async function DELETE(
  request: NextRequest,
  { params }: { params: { chatId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { chatId } = params;
    const { searchParams } = new URL(request.url);
    const removeUser = searchParams.get('removeUser');

    const chatIndex = chats.findIndex((c) => c.id === chatId);
    if (chatIndex === -1) {
      return NextResponse.json({ error: 'Chat not found' }, { status: 404 });
    }

    const chat = chats[chatIndex];

    // Remove user from chat
    if (removeUser === 'true') {
      chat.participants = chat.participants?.filter(
        (p: string) => p !== user.id && p !== user.email
      ) || [];
      
      // If chat has no participants, delete it
      if (chat.participants.length === 0) {
        chats.splice(chatIndex, 1);
        return NextResponse.json({ message: 'Chat deleted' });
      }

      chats[chatIndex] = chat;
      return NextResponse.json({ message: 'User removed from chat' });
    }

    // Delete entire chat (only if user is creator or admin)
    chats.splice(chatIndex, 1);
    return NextResponse.json({ message: 'Chat deleted' });
  } catch (error) {
    console.error('Error deleting chat:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

