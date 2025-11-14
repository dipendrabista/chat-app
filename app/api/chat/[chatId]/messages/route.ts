/**
 * Chat Messages API
 * 
 * Handles message operations: get messages, send messages
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route';

// Mock database - Replace with your actual database
const messages: any[] = [];

// Get current user from session
async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return null;
  }
  return {
    id: (session.user as any).id || session.user.email,
    name: session.user.name || 'User',
    email: session.user.email,
    image: session.user.image,
  };
}

// GET /api/chat/[chatId]/messages - Get messages for a chat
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
    const { searchParams } = new URL(request.url);
    const cursor = searchParams.get('cursor');
    const limit = parseInt(searchParams.get('limit') || '50');

    // Get messages for this chat
    let chatMessages = messages
      .filter((msg) => msg.chatId === chatId)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    // Apply pagination if cursor provided
    if (cursor) {
      const cursorIndex = chatMessages.findIndex((msg) => msg.id === cursor);
      if (cursorIndex !== -1) {
        chatMessages = chatMessages.slice(0, cursorIndex);
      }
    }

    // Limit results
    const limitedMessages = chatMessages.slice(-limit);
    const hasMore = chatMessages.length > limit;

    // Transform messages
    const transformedMessages = limitedMessages.map((msg) => ({
      id: msg.id,
      senderId: msg.senderId,
      senderName: msg.senderName,
      senderAvatar: msg.senderAvatar,
      content: msg.content,
      timestamp: new Date(msg.timestamp),
      isRead: msg.isRead || false,
      readBy: msg.readBy || [],
    }));

    return NextResponse.json({
      messages: transformedMessages,
      hasMore,
      nextCursor: hasMore ? limitedMessages[0]?.id : undefined,
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/chat/[chatId]/messages - Send a message
export async function POST(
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
    const { content } = body;

    if (!content || !content.trim()) {
      return NextResponse.json({ error: 'Message content required' }, { status: 400 });
    }

    // Create new message
    const newMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      chatId,
      senderId: user.id,
      senderName: user.name,
      senderAvatar: user.image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`,
      content: content.trim(),
      timestamp: new Date().toISOString(),
      isRead: false,
      readBy: [],
    };

    messages.push(newMessage);

    // Return the message
    return NextResponse.json({
      message: {
        id: newMessage.id,
        senderId: newMessage.senderId,
        senderName: newMessage.senderName,
        senderAvatar: newMessage.senderAvatar,
        content: newMessage.content,
        timestamp: new Date(newMessage.timestamp),
        isRead: false,
        readBy: [],
      },
    });
  } catch (error) {
    console.error('Error sending message:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

