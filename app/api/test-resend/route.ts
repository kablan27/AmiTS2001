
// Cette route de test Resend a été supprimée car le service Resend ne fonctionne pas
// L'application utilise maintenant uniquement le service SMTP

import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json(
    { 
      error: 'Service Resend supprimé - utilisez uniquement SMTP',
      message: 'Cette API de test n\'est plus disponible' 
    },
    { status: 410 }
  );
}

export async function GET() {
  return NextResponse.json(
    { 
      error: 'Service Resend supprimé - utilisez uniquement SMTP',
      message: 'Cette API de test n\'est plus disponible' 
    },
    { status: 410 }
  );
}