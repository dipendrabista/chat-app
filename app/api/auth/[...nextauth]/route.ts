/**
 * NextAuth API Route
 * 
 * Handles authentication with Google OAuth
 */

import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    }),
  ],
  callbacks: {
    async session({ session, token }: any) {
      // Add user ID to session
      if (session.user && token.sub) {
        (session.user as any).id = token.sub;
      }
      
      // Store user in database when session is created
      if (session.user) {
        try {
          const { userDb } = await import('@/lib/db');
          await userDb.createOrUpdate({
            email: session.user.email || '',
            name: session.user.name || 'User',
            avatar: session.user.image || undefined,
            status: 'online',
          });
        } catch (error) {
          console.error('Error storing user in session callback:', error);
        }
      }
      
      return session;
    },
    async jwt({ token, user, account }: any) {
      // Initial sign in
      if (account && user) {
        token.id = (user as any).id;
        
        // Store user in database when they first sign in
        try {
          const { userDb } = await import('@/lib/db');
          await userDb.createOrUpdate({
            email: (user as any).email || '',
            name: (user as any).name || 'User',
            avatar: (user as any).image || undefined,
            status: 'online',
          });
        } catch (error) {
          console.error('Error storing user in JWT callback:', error);
        }
      }
      return token;
    },
  },
  pages: {
    signIn: '/auth/signin',
    signOut: '/auth/signout',
    error: '/auth/error',
  },
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };

