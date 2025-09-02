
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import ActiveMemberService from '@/lib/services/activeMemberService'

// GET: Évaluer les critères d'un membre
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const memberId = searchParams.get('memberId')

    if (!memberId) {
      return NextResponse.json({ error: 'ID membre requis' }, { status: 400 })
    }

    // Seuls les admins peuvent évaluer d'autres membres
    const userRole = (session.user as any).role
    if (memberId !== session.user.id && !['SYSTEM_ADMIN', 'ADMIN', 'PRESIDENT'].includes(userRole)) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
    }

    const criteria = await ActiveMemberService.evaluateMemberCriteria(memberId)
    
    return NextResponse.json({ criteria })

  } catch (error) {
    console.error('Erreur évaluation critères membre actif:', error)
    return NextResponse.json(
      { error: 'Erreur lors de l\'évaluation des critères' },
      { status: 500 }
    )
  }
}

// POST: Mettre à jour le statut automatiquement ou manuellement
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const userRole = (session.user as any).role
    if (!['SYSTEM_ADMIN', 'ADMIN', 'PRESIDENT'].includes(userRole)) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 })
    }

    const { memberId, action, isActive, notes } = await request.json()

    if (!memberId) {
      return NextResponse.json({ error: 'ID membre requis' }, { status: 400 })
    }

    let result
    
    switch (action) {
      case 'auto-update':
        result = await ActiveMemberService.updateActiveMemberStatus(memberId)
        break

      case 'manual-set':
        if (typeof isActive !== 'boolean') {
          return NextResponse.json({ error: 'Statut actif requis' }, { status: 400 })
        }
        await ActiveMemberService.setActiveMemberStatusManually(memberId, isActive, notes)
        result = isActive
        break

      case 'remove-override':
        await ActiveMemberService.removeManualOverride(memberId)
        result = await ActiveMemberService.updateActiveMemberStatus(memberId)
        break

      default:
        return NextResponse.json({ error: 'Action non reconnue' }, { status: 400 })
    }

    return NextResponse.json({ 
      success: true,
      isActiveMember: result 
    })

  } catch (error) {
    console.error('Erreur mise à jour statut membre actif:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour du statut' },
      { status: 500 }
    )
  }
}
