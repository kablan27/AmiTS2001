
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const { pathname } = req.nextUrl;

    // Rediriger vers la page de connexion si pas authentifié
    if (!token && !pathname.startsWith('/auth') && pathname !== '/') {
      const url = new URL('/auth/signin', req.url);
      url.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(url);
    }

    // Si authentifié, gérer les redirections
    if (token) {
      // Rediriger l'ancienne route admin vers la nouvelle
      if (pathname.startsWith('/admin/system')) {
        return NextResponse.redirect(new URL('/dashboard/admin/system', req.url));
      }

      // Empêcher les membres normaux d'accéder aux pages admin système
      if (pathname.startsWith('/dashboard/admin') && !token.isSystemAdmin) {
        return NextResponse.redirect(new URL('/dashboard', req.url));
      }

      // Rediriger vers la page appropriée depuis la racine
      if (pathname === '/') {
        return NextResponse.redirect(new URL('/dashboard', req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;
        
        // Toujours autoriser l'accès aux pages publiques
        if (pathname === '/' || pathname.startsWith('/auth')) {
          return true;
        }

        // Vérifier l'authentification pour les autres pages
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    // Match all request paths except for the ones starting with:
    // - api (API routes)
    // - _next/static (static files)
    // - _next/image (image optimization files)
    // - favicon.ico (favicon file)
    // - public files (public folder)
    "/((?!api|_next/static|_next/image|favicon.ico|public).*)",
  ],
};
