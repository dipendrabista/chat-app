/**
 * Users API Route
 * 
 * Get list of all users (for adding to chat)
 * Returns all logged-in users from the users store
 */

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import { userDb } from '@/lib/db';

// GET /api/users - Get all users (excluding current user)
// Returns users from database, or fallback to in-memory store
// Optimized for fast response
export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const currentUserId = (session.user as any).id || session.user.email;
    const currentUserEmail = session.user.email;

    // Get all users from database (or in-memory store if no DB)
    // This is now optimized - if DB failed, it skips DB immediately
    const users = await userDb.getAll(currentUserId);

    // Fast deduplication using Map
    const uniqueUsersMap = new Map<string, typeof users[0]>();
    for (const user of users) {
      const key = user.email || user.id;
      if (!uniqueUsersMap.has(key)) {
        uniqueUsersMap.set(key, user);
      }
    }

    // Fast filter - exclude current user
    const otherUsers = Array.from(uniqueUsersMap.values()).filter(
      (user) => user.id !== currentUserId && 
                user.email !== currentUserEmail && 
                user.email !== currentUserId
    );

    // Return with cache headers for better performance
    return NextResponse.json(
      { users: otherUsers },
      {
        headers: {
          'Cache-Control': 'private, max-age=5', // Cache for 5 seconds
        },
      }
    );
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

