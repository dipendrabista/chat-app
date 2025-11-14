/**
 * Messages API Route
 * 
 * Handles message operations: get messages, send messages
 * Uses in-memory store (replace with database in production)
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route';
import { getUser } from '@/lib/users-store';

// In-memory store for messages (replace with database)
const messagesStore = new Map<string, any[]>();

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

// Helper to generate message ID
function generateMessageId() {
  return `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// GET /api/chats/[chatId]/messages - Get messages for a chat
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
    const messages = messagesStore.get(chatId) || [];

    // Transform messages to include sender info
    const messagesWithSender = messages.map((msg) => {
      const senderUser = getUser(msg.senderId);
      return {
        id: msg.id,
        senderId: msg.senderId,
        senderName: senderUser?.name || msg.senderName || 'Unknown',
        senderAvatar: senderUser?.avatar || msg.senderAvatar,
        content: msg.content,
        timestamp: msg.timestamp,
        isRead: msg.isRead || false,
        readBy: msg.readBy || [],
      };
    });

    return NextResponse.json({ 
      messages: messagesWithSender,
      hasMore: false,
      nextCursor: undefined,
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/chats/[chatId]/messages - Send a message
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
    const formData = await request.formData();
    const content = formData.get('content') as string;

    if (!content || !content.trim()) {
      return NextResponse.json({ error: 'Message content is required' }, { status: 400 });
    }

    // Get or create messages array for this chat
    const chatMessages = messagesStore.get(chatId) || [];
    messagesStore.set(chatId, chatMessages);

    // Create new message
    const newMessage = {
      id: generateMessageId(),
      chatId: chatId,
      senderId: user.id,
      senderName: user.name,
      senderAvatar: user.image,
      content: content.trim(),
      timestamp: new Date(),
      isRead: false,
      readBy: [user.id],
    };

    chatMessages.push(newMessage);

    // Update chat's last message (if chat exists)
    // This would be done in a real database with a join or update query
    // For now, we'll just return the message

    return NextResponse.json({ message: newMessage }, { status: 201 });
  } catch (error) {
    console.error('Error sending message:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

