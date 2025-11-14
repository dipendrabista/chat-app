/**
 * Get Current User API
 * 
 * Returns the current authenticated user
 * Also stores the user in the users store
 */

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import { userDb } from '@/lib/db';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Store user in database (or in-memory store if no DB)
    const dbUser = await userDb.createOrUpdate({
      email: session.user.email || '',
      name: session.user.name || 'User',
      avatar: session.user.image || undefined,
      status: 'online',
    });

    const user = {
      id: dbUser.id || (session.user as any).id || session.user.email || 'user-1',
      name: dbUser.name || session.user.name || 'User',
      email: dbUser.email || session.user.email || '',
      avatar: dbUser.avatar || session.user.image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${session.user.name}`,
      status: (dbUser.status as 'online') || 'online',
    };

    // Also add to users store for chat creation
    const { addUser } = await import('@/lib/users-store');
    addUser(user);

    return NextResponse.json({ user });
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

