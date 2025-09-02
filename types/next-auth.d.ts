
import NextAuth from 'next-auth';
import { UserRole, MemberStatus } from '@prisma/client';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email?: string | null;
      name?: string | null; 
      image?: string | null;
      firstName?: string;
      lastName?: string;
      role?: UserRole;
      memberStatus?: MemberStatus;
      memberNumber?: string;
      isValidMember?: boolean;
      isSystemAdmin?: boolean;
    };
  }

  interface User {
    id: string;
    email: string;
    name: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    memberStatus?: MemberStatus;
    memberNumber?: string;
    isValidMember: boolean;
    isSystemAdmin: boolean;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role?: UserRole;
    memberStatus?: MemberStatus;
    memberNumber?: string;
    firstName?: string;
    lastName?: string;
    isValidMember?: boolean;
    isSystemAdmin?: boolean;
  }
}
