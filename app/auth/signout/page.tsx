'use client';

import { useEffect } from 'react';
import { signOut, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function SignOutPage() {
  const { data: session } = useSession();
  const router = useRouter();

  useEffect(() => {
    const performSignOut = async () => {
      try {
        // Remove user from users store if session exists
        if (session?.user) {
          try {
            const { removeUser } = await import('@/lib/users-store');
            const userId = (session.user as any).id || session.user.email || '';
            if (userId) {
              removeUser(userId);
            }
          } catch (error) {
            console.error('Error removing user from store:', error);
          }
        }

        // Sign out from NextAuth
        await signOut({ 
          callbackUrl: '/auth/signin', 
          redirect: true 
        });
      } catch (error) {
        console.error('Error signing out:', error);
        // Force redirect even if signOut fails
        router.push('/auth/signin');
      }
    };

    performSignOut();
  }, [session, router]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-muted-foreground">Signing out...</p>
      </div>
    </div>
  );
}
