
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import ActiveMemberService from '@/lib/services/activeMemberService'

// POST: Enregistrer une participation de membre
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const { memberId, type, description, eventId, isRemote } = await request.json()

    if (!memberId || !type) {
      return NextResponse.json(
        { error: 'ID membre et type de participation requis' },
        { status: 400 }
      )
    }

    // Seuls les admins peuvent enregistrer des participations pour d'autres membres
    const userRole = (session.user as any).role
    if (memberId !== session.user.id && !['SYSTEM_ADMIN', 'ADMIN', 'PRESIDENT'].includes(userRole)) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
    }

    await ActiveMemberService.recordMemberParticipation(
      memberId,
      type,
      description,
      eventId,
      isRemote || false
    )

    return NextResponse.json({ 
      success: true,
      message: 'Participation enregistrée avec succès'
    })

  } catch (error) {
    console.error('Erreur enregistrement participation:', error)
    return NextResponse.json(
      { error: 'Erreur lors de l\'enregistrement de la participation' },
      { status: 500 }
    )
  }
}
