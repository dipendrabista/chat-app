/**
 * useUser Hook
 * 
 * Production-ready hook for current user information
 * Falls back to mock data in development if backend is unavailable
 * Uses NextAuth session if available
 */

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { config } from '@/lib/config';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  status: 'online' | 'offline' | 'away' | 'busy';
  lastSeen?: Date;
}

interface UseUserReturn {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
  isMockData?: boolean;
}

// Mock user for development
const mockUser: User = {
  id: 'user-1',
  name: 'You',
  email: 'you@example.com',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=You',
  status: 'online',
};

export function useUser(): UseUserReturn {
  const { data: session, status: sessionStatus } = useSession();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [isMockData, setIsMockData] = useState(false);

  useEffect(() => {
          // If we have a NextAuth session, use it
          if (session?.user) {
            const sessionUser: User = {
              id: session.user.id || session.user.email || 'user-1',
              name: session.user.name || 'User',
              email: session.user.email || '',
              avatar: session.user.image || undefined,
              status: 'online',
            };
            
            // Store user in users store so it appears in users list
            // Use setTimeout to avoid blocking the UI
            setTimeout(async () => {
              try {
                const { addUser } = await import('@/lib/users-store');
                addUser(sessionUser);
              } catch (error) {
                console.error('Error storing user:', error);
              }
            }, 0);
            
            setUser(sessionUser);
            setIsMockData(false);
            setIsLoading(false);
            return;
          }

    // If session is loading, wait
    if (sessionStatus === 'loading') {
      return;
    }

    // Otherwise, fetch from API
    const fetchUser = async () => {
      try {
        const response = await fetch(`${config.apiUrl}/user/me`, {
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          if (response.status === 401) {
            // User not authenticated - redirect to login
            window.location.href = '/auth/signin';
            return;
          }
          throw new Error(`Failed to fetch user: ${response.statusText}`);
        }

        const data = await response.json();
        setUser(data.user || data.data);
        setIsMockData(false);
      } catch (err) {
        // If backend is unavailable and we're in development, use mock data
        if (config.useMockData && err instanceof Error && err.message.includes('Failed to fetch')) {
          console.warn('Backend unavailable, using mock user data for development');
          setUser(mockUser);
          setIsMockData(true);
          setError(null);
        } else {
          setError(err instanceof Error ? err : new Error('Failed to fetch user'));
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [session, sessionStatus]);

  return {
    user,
    isLoading,
    error,
    isMockData,
  };
}

