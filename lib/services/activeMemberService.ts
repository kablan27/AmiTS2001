
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export interface ActiveMemberCriteria {
  isUpToDateWithQuarterlyCotisation: boolean
  isUpToDateWithExceptionalCotisation: boolean
  hasActiveParticipation: boolean
  hasCompletedProbation: boolean
  withinGracePeriod: boolean
}

export class ActiveMemberService {
  private static readonly QUARTERLY_COTISATION_AMOUNT = 10000 // CFA
  private static readonly PROBATION_PERIOD_MONTHS = 6
  private static readonly GRACE_PERIOD_MONTHS = 12
  private static readonly PARTICIPATION_REQUIRED_DAYS = 90 // Participation requise dans les 90 derniers jours

  /**
   * Évalue les critères d'un membre pour le statut actif
   */
  static async evaluateMemberCriteria(memberId: string): Promise<ActiveMemberCriteria> {
    const member = await prisma.user.findUnique({
      where: { id: memberId },
      include: {
        transactions: {
          where: {
            status: 'COMPLETED',
            type: {
              in: ['QUARTERLY_COTISATION', 'EXCEPTIONAL_COTISATION']
            }
          },
          orderBy: { paidDate: 'desc' }
        },
        participations: {
          orderBy: { participationDate: 'desc' },
          take: 10
        }
      }
    })

    if (!member) {
      throw new Error('Membre non trouvé')
    }

    const now = new Date()
    
    // Vérifier période probatoire (6 mois minimum depuis l'adhésion)
    const hasCompletedProbation = this.hasCompletedProbationPeriod(member.joinDate, now)
    
    // Vérifier cotisations trimestrielles
    const isUpToDateWithQuarterlyCotisation = this.isUpToDateWithQuarterlyCotisation(
      member.transactions, now
    )
    
    // Vérifier cotisations exceptionnelles
    const isUpToDateWithExceptionalCotisation = this.isUpToDateWithExceptionalCotisation(
      member.transactions, now
    )
    
    // Vérifier participation active
    const hasActiveParticipation = this.hasActiveParticipation(
      member.participations, member.lastParticipationDate, now
    )
    
    // Vérifier période de grâce (1 an)
    const withinGracePeriod = this.isWithinGracePeriod(
      member.lastParticipationDate || member.joinDate, now
    )

    return {
      isUpToDateWithQuarterlyCotisation,
      isUpToDateWithExceptionalCotisation,
      hasActiveParticipation,
      hasCompletedProbation,
      withinGracePeriod
    }
  }

  /**
   * Met à jour automatiquement le statut de membre actif
   */
  static async updateActiveMemberStatus(memberId: string, criteria?: ActiveMemberCriteria): Promise<boolean> {
    const memberCriteria = criteria || await this.evaluateMemberCriteria(memberId)
    
    // Un membre est actif s'il remplit TOUS les critères
    const shouldBeActiveMember = 
      memberCriteria.hasCompletedProbation &&
      memberCriteria.isUpToDateWithQuarterlyCotisation &&
      memberCriteria.isUpToDateWithExceptionalCotisation &&
      memberCriteria.hasActiveParticipation &&
      memberCriteria.withinGracePeriod

    const member = await prisma.user.findUnique({
      where: { id: memberId },
      select: { isActiveMember: true, activeMemberManualOverride: true }
    })

    if (!member) {
      throw new Error('Membre non trouvé')
    }

    // Ne pas modifier si override manuel est activé
    if (member.activeMemberManualOverride) {
      return member.isActiveMember
    }

    // Mettre à jour seulement si le statut change
    if (member.isActiveMember !== shouldBeActiveMember) {
      await prisma.user.update({
        where: { id: memberId },
        data: {
          isActiveMember: shouldBeActiveMember,
          memberStatus: shouldBeActiveMember ? 'ACTIVE' : 'ADHERENT',
          activeMemberSince: shouldBeActiveMember && !member.isActiveMember 
            ? new Date() 
            : undefined,
          lastActiveStatusCheck: new Date()
        }
      })
    } else {
      // Mettre à jour seulement la date de vérification
      await prisma.user.update({
        where: { id: memberId },
        data: {
          lastActiveStatusCheck: new Date()
        }
      })
    }

    return shouldBeActiveMember
  }

  /**
   * Met à jour manuellement le statut de membre actif
   */
  static async setActiveMemberStatusManually(
    memberId: string, 
    isActive: boolean, 
    notes?: string
  ): Promise<void> {
    await prisma.user.update({
      where: { id: memberId },
      data: {
        isActiveMember: isActive,
        memberStatus: isActive ? 'ACTIVE' : 'ADHERENT',
        activeMemberManualOverride: true,
        activeMemberNotes: notes,
        activeMemberSince: isActive ? new Date() : undefined,
        lastActiveStatusCheck: new Date()
      }
    })
  }

  /**
   * Désactive l'override manuel
   */
  static async removeManualOverride(memberId: string): Promise<void> {
    await prisma.user.update({
      where: { id: memberId },
      data: {
        activeMemberManualOverride: false,
        activeMemberNotes: null
      }
    })

    // Réappliquer les critères automatiques
    await this.updateActiveMemberStatus(memberId)
  }

  /**
   * Met à jour tous les membres automatiquement (tâche périodique)
   */
  static async updateAllMembersStatus(): Promise<{
    processed: number
    activated: number
    deactivated: number
    errors: string[]
  }> {
    const members = await prisma.user.findMany({
      where: {
        isSystemAdmin: false,
        activeMemberManualOverride: false
      },
      select: { id: true, isActiveMember: true }
    })

    let processed = 0
    let activated = 0
    let deactivated = 0
    const errors: string[] = []

    for (const member of members) {
      try {
        const wasActive = member.isActiveMember
        const isNowActive = await this.updateActiveMemberStatus(member.id)
        
        if (!wasActive && isNowActive) activated++
        if (wasActive && !isNowActive) deactivated++
        
        processed++
      } catch (error) {
        errors.push(`Erreur membre ${member.id}: ${error}`)
      }
    }

    return { processed, activated, deactivated, errors }
  }

  /**
   * Enregistrer une participation de membre
   */
  static async recordMemberParticipation(
    memberId: string,
    type: string,
    description?: string,
    eventId?: number | null,
    isRemote: boolean = false
  ): Promise<void> {
    await prisma.memberParticipation.create({
      data: {
        memberId,
        type,
        description,
        eventId,
        isRemote,
        participationDate: new Date()
      }
    })

    // Mettre à jour la date de dernière participation
    await prisma.user.update({
      where: { id: memberId },
      data: {
        lastParticipationDate: new Date()
      }
    })

    // Réévaluer le statut automatiquement
    await this.updateActiveMemberStatus(memberId)
  }

  // Méthodes privées d'évaluation des critères

  private static hasCompletedProbationPeriod(joinDate: Date, currentDate: Date): boolean {
    const probationEndDate = new Date(joinDate)
    probationEndDate.setMonth(probationEndDate.getMonth() + this.PROBATION_PERIOD_MONTHS)
    return currentDate >= probationEndDate
  }

  private static isUpToDateWithQuarterlyCotisation(transactions: any[], currentDate: Date): boolean {
    const currentQuarter = Math.floor((currentDate.getMonth()) / 3) + 1
    const currentYear = currentDate.getFullYear()
    
    // Chercher la dernière cotisation trimestrielle pour l'année en cours
    const lastQuarterlyCotisation = transactions.find(t => 
      t.type === 'QUARTERLY_COTISATION' && 
      t.paidDate &&
      new Date(t.paidDate).getFullYear() === currentYear &&
      Math.floor((new Date(t.paidDate).getMonth()) / 3) + 1 >= currentQuarter
    )

    return !!lastQuarterlyCotisation
  }

  private static isUpToDateWithExceptionalCotisation(transactions: any[], currentDate: Date): boolean {
    // Considérer à jour si aucune cotisation exceptionnelle n'est requise
    // ou si la dernière cotisation exceptionnelle due est payée
    
    // Pour simplifier, on considère qu'il n'y a pas de cotisations exceptionnelles en attente
    // si aucune transaction exceptionnelle n'existe dans les 3 derniers mois
    const threeMonthsAgo = new Date(currentDate)
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3)

    const recentExceptionalCotisation = transactions.find(t => 
      t.type === 'EXCEPTIONAL_COTISATION' && 
      t.paidDate &&
      new Date(t.paidDate) >= threeMonthsAgo
    )

    return true // Pour l'instant, considérer toujours à jour
  }

  private static hasActiveParticipation(
    participations: any[], 
    lastParticipationDate: Date | null, 
    currentDate: Date
  ): boolean {
    // Vérifier participation dans les 90 derniers jours
    const requiredDate = new Date(currentDate)
    requiredDate.setDate(requiredDate.getDate() - this.PARTICIPATION_REQUIRED_DAYS)

    // Chercher participation récente
    const recentParticipation = participations.find(p => 
      new Date(p.participationDate) >= requiredDate
    )

    // Ou vérifier la date de dernière participation
    if (lastParticipationDate && new Date(lastParticipationDate) >= requiredDate) {
      return true
    }

    return !!recentParticipation
  }

  private static isWithinGracePeriod(lastActivityDate: Date, currentDate: Date): boolean {
    const gracePeriodEnd = new Date(lastActivityDate)
    gracePeriodEnd.setMonth(gracePeriodEnd.getMonth() + this.GRACE_PERIOD_MONTHS)
    return currentDate <= gracePeriodEnd
  }
}

export default ActiveMemberService
