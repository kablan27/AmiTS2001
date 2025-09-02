

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

interface RouteParams {
  params: { id: string }
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const { shareMethod, recipients, message } = await request.json();

    // Simuler le partage du document
    const documentId = params.id;
    const shareUrl = `${process.env.NEXTAUTH_URL}/dashboard/documents/${documentId}`;
    
    console.log(`Document ${documentId} partagé par ${session.user.email}:`, {
      shareMethod,
      recipients,
      message,
      shareUrl
    });

    // Ici, on enverrait les notifications selon la méthode choisie
    if (shareMethod === 'email') {
      // Envoyer par email
      console.log('Email envoyé à:', recipients);
    } else if (shareMethod === 'sms') {
      // Envoyer par SMS
      console.log('SMS envoyé à:', recipients);
    } else if (shareMethod === 'link') {
      // Générer un lien de partage
      console.log('Lien de partage généré:', shareUrl);
    }

    return NextResponse.json({ 
      success: true, 
      shareUrl,
      message: 'Document partagé avec succès'
    });
  } catch (error) {
    console.error('Error sharing document:', error);
    return NextResponse.json(
      { error: 'Erreur lors du partage du document' },
      { status: 500 }
    );
  }
}
