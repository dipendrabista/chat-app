/**
 * Add User by Email API
 * 
 * Add a user by Gmail ID/email (like Skype)
 * Creates user if doesn't exist, or returns existing user
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import { userDb } from '@/lib/db';

// POST /api/users/add-by-email - Add user by email
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { email } = body;

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid email required' }, { status: 400 });
    }

    // This API is for ADDING existing users only, not creating new users
    // Check if user already exists in users store (from Google login or previous addition)
    // This is fast - in-memory check (immediate)
    const { getUserByEmail, addUser } = await import('@/lib/users-store');
    let user = getUserByEmail(email);
    
    // If not in users store, check database (with timeout to avoid blocking)
    // Use Promise.race with timeout to ensure fast response
    if (!user) {
      try {
        // Set a timeout for database check (max 500ms - wait a bit longer for DB)
        const dbCheckPromise = userDb.getByEmail(email);
        const timeoutPromise = new Promise<null>((resolve) =>
          setTimeout(() => resolve(null), 500)
        );
        
        const result = await Promise.race([dbCheckPromise, timeoutPromise]);
        if (result) {
          user = result;
        }
      } catch (error) {
        // If database check times out or fails, user doesn't exist
        // Don't log to avoid spam - just continue
      }
    }

    // If user exists (from Google login or previous addition), return existing user
    if (user) {
      // Ensure user is in users store for chat creation
      addUser({
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        status: user.status,
      });
      
      return NextResponse.json({ user });
    }

    // User doesn't exist - return error (don't create new user)
    // User must exist (from Google login) before they can be added to chat
    return NextResponse.json(
      { 
        error: 'User not found. User must sign in with Google first before they can be added to chat.',
        code: 'USER_NOT_FOUND'
      },
      { status: 404 }
    );
  } catch (error) {
    console.error('Error adding user by email:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

