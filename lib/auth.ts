
import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
// import { PrismaAdapter } from '@next-auth/prisma-adapter';
import { prisma } from './db';
import bcrypt from 'bcryptjs';
import { UserRole } from '@prisma/client';

export const authOptions: NextAuthOptions = {
  // adapter: PrismaAdapter(prisma), // Commenté pour éviter les conflits avec Credentials
  providers: [
    CredentialsProvider({
      id: 'credentials',
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Mot de passe', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email et mot de passe requis');
        }

        try {
          const user = await prisma.user.findUnique({
            where: { email: credentials.email.toLowerCase() },
          });

          if (!user) {
            throw new Error('Utilisateur non trouvé');
          }

          // Vérifier si l'utilisateur est autorisé à se connecter
          const isSystemAdmin = user.isSystemAdmin || user.role === 'SYSTEM_ADMIN';
          const isValidMember = user.isValidMember;
          const hasAdminRole = ['PRESIDENT', 'TREASURER', 'SECRETARY_GENERAL', 'AUDITOR', 'ADMIN'].includes(user.role);
          
          if (!isSystemAdmin && !isValidMember && !hasAdminRole) {
            throw new Error('Utilisateur non validé. Contactez un administrateur pour valider votre compte.');
          }

          const isValidPassword = await bcrypt.compare(
            credentials.password,
            user.password
          );

          if (!isValidPassword) {
            throw new Error('Mot de passe incorrect');
          }

          // Update last login
          await prisma.user.update({
            where: { id: user.id },
            data: { lastLogin: new Date() },
          });

          return {
            id: user.id,
            email: user.email,
            name: `${user.firstName} ${user.lastName}`,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            memberStatus: user.memberStatus || undefined,
            memberNumber: user.memberNumber || undefined,
            isValidMember: user.isValidMember,
            isSystemAdmin: user.isSystemAdmin,
          };
        } catch (error) {
          console.error('Auth error:', error);
          throw error;
        }
      },
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60, // 24 hours
  },
  jwt: {
    maxAge: 24 * 60 * 60, // 24 hours
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.memberStatus = user.memberStatus;
        token.memberNumber = user.memberNumber;
        token.firstName = user.firstName;
        token.lastName = user.lastName;
        token.isValidMember = user.isValidMember;
        token.isSystemAdmin = user.isSystemAdmin;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.sub as string;
        session.user.role = token.role as UserRole;
        session.user.memberStatus = token.memberStatus;
        session.user.memberNumber = token.memberNumber as string;
        session.user.firstName = token.firstName as string;
        session.user.lastName = token.lastName as string;
        session.user.isValidMember = token.isValidMember as boolean;
        session.user.isSystemAdmin = token.isSystemAdmin as boolean;
      }
      return session;
    },
    async signIn({ user, account, profile }) {
      console.log('SignIn callback:', { user, account });
      return true; // Toujours permettre la connexion si les credentials sont valides
    },
    async redirect({ url, baseUrl }) {
      console.log('Redirect callback:', { url, baseUrl });
      
      // Pour la déconnexion, toujours rediriger vers la page d'accueil
      if (url.includes('/api/auth/signout')) {
        return baseUrl;
      }
      
      // Si c'est une URL de callback après connexion, rediriger vers /redirect
      // qui ensuite déterminera où aller en fonction de la session
      if (url === baseUrl || url.includes('callbackUrl')) {
        return `${baseUrl}/redirect`;
      }
      
      // Si l'URL est une URL relative
      if (url.startsWith('/')) {
        return `${baseUrl}${url}`;
      }
      
      // Si l'URL commence par baseUrl, la retourner telle quelle
      if (url.startsWith(baseUrl)) {
        return url;
      }
      
      // Sinon retourner baseUrl (page d'accueil)
      return baseUrl;
    },
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: false,
};
