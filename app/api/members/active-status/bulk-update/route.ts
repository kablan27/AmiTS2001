
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import ActiveMemberService from '@/lib/services/activeMemberService'

// POST: Mise à jour en masse de tous les membres
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const userRole = (session.user as any).role
    if (!['SYSTEM_ADMIN', 'ADMIN'].includes(userRole)) {
      return NextResponse.json({ error: 'Accès refusé - Admin requis' }, { status: 403 })
    }

    console.log('Début de la mise à jour en masse des statuts de membres actifs')
    
    const result = await ActiveMemberService.updateAllMembersStatus()

    console.log('Résultat mise à jour en masse:', result)
    
    return NextResponse.json({ 
      success: true,
      ...result 
    })

  } catch (error) {
    console.error('Erreur mise à jour en masse:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour en masse' },
      { status: 500 }
    )
  }
}
