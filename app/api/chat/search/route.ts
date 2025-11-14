/**
 * Search Chats API Route
 * 
 * Search for chats by name or participants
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

// GET /api/chat/search?q=query - Search chats
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || '';

    if (!query.trim()) {
      return NextResponse.json({ chats: [] });
    }

    // Search chats where current user is a participant
    const userChats = chats.filter(
      (chat) => chat.participants?.includes(user.id) || chat.participants?.includes(user.email)
    );

    // Filter by search query
    const searchLower = query.toLowerCase();
    const filteredChats = userChats.filter((chat) => {
      const chatName = chat.name?.toLowerCase() || '';
      const participantNames = chat.participants
        ?.map((p: string) => p.toLowerCase())
        .join(' ') || '';
      return chatName.includes(searchLower) || participantNames.includes(searchLower);
    });

    // Transform chats
    const transformedChats = filteredChats.map((chat) => ({
      id: chat.id,
      name: chat.name || 'Unknown',
      avatar: chat.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${chat.name}`,
      lastMessage: '',
      lastMessageTime: '',
      unreadCount: 0,
      isOnline: chat.isOnline || false,
      isPinned: chat.isPinned || false,
    }));

    return NextResponse.json({ chats: transformedChats });
  } catch (error) {
    console.error('Error searching chats:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

