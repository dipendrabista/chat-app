/**
 * Type declarations for next-auth
 * Ensures TypeScript can resolve next-auth modules
 */

declare module 'next-auth/react' {
  import { SessionProviderProps } from 'next-auth/react';
  export function useSession(): {
    data: any;
    status: 'loading' | 'authenticated' | 'unauthenticated';
  };
  export function signIn(provider?: string, options?: any): Promise<any>;
  export function signOut(options?: any): Promise<void>;
  export function SessionProvider(props: SessionProviderProps): JSX.Element;
}

declare module 'next-auth' {
  export default function NextAuth(options: any): any;
  export type NextAuthOptions = any;
}

declare module 'next-auth/providers/google' {
  export default function GoogleProvider(options: any): any;
}

