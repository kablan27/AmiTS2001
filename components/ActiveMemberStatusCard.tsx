
'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Switch } from './ui/switch'
import { Textarea } from './ui/textarea'
import { Label } from './ui/label'
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  Users, 
  CreditCard, 
  Activity,
  Settings,
  RefreshCw,
  AlertCircle
} from 'lucide-react'
import { Alert, AlertDescription } from './ui/alert'

interface ActiveMemberCriteria {
  isUpToDateWithQuarterlyCotisation: boolean
  isUpToDateWithExceptionalCotisation: boolean
  hasActiveParticipation: boolean
  hasCompletedProbation: boolean
  withinGracePeriod: boolean
}

interface ActiveMemberStatusCardProps {
  memberId: string
  currentStatus: boolean
  manualOverride: boolean
  notes?: string
  onStatusUpdate?: (newStatus: boolean) => void
  canEdit?: boolean
}

export default function ActiveMemberStatusCard({
  memberId,
  currentStatus,
  manualOverride,
  notes,
  onStatusUpdate,
  canEdit = false
}: ActiveMemberStatusCardProps) {
  const [criteria, setCriteria] = useState<ActiveMemberCriteria | null>(null)
  const [loading, setLoading] = useState(false)
  const [isManualMode, setIsManualMode] = useState(manualOverride)
  const [manualStatus, setManualStatus] = useState(currentStatus)
  const [manualNotes, setManualNotes] = useState(notes || '')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    loadCriteria()
  }, [memberId])

  const loadCriteria = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/members/active-status?memberId=${memberId}`)
      
      if (!response.ok) {
        throw new Error('Erreur lors du chargement des critères')
      }

      const data = await response.json()
      setCriteria(data.criteria)
    } catch (err) {
      setError('Impossible de charger les critères')
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (action: string, isActive?: boolean, notes?: string) => {
    try {
      setLoading(true)
      setError('')
      setSuccess('')

      const response = await fetch('/api/members/active-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          memberId,
          action,
          isActive,
          notes
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Erreur lors de la mise à jour')
      }

      const data = await response.json()
      setSuccess('Statut mis à jour avec succès')
      
      if (onStatusUpdate) {
        onStatusUpdate(data.isActiveMember)
      }

      // Recharger les critères
      await loadCriteria()

    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleAutoUpdate = () => {
    updateStatus('auto-update')
  }

  const handleManualSet = () => {
    updateStatus('manual-set', manualStatus, manualNotes)
    setIsManualMode(true)
  }

  const handleRemoveOverride = () => {
    updateStatus('remove-override')
    setIsManualMode(false)
  }

  const getCriterionIcon = (met: boolean) => {
    return met ? (
      <CheckCircle className="h-4 w-4 text-green-500" />
    ) : (
      <XCircle className="h-4 w-4 text-red-500" />
    )
  }

  const getStatusBadge = () => {
    if (manualOverride) {
      return (
        <Badge variant={currentStatus ? "default" : "secondary"} className="gap-1">
          <Settings className="h-3 w-3" />
          {currentStatus ? 'Actif (Manuel)' : 'Non-actif (Manuel)'}
        </Badge>
      )
    }

    return (
      <Badge variant={currentStatus ? "default" : "secondary"}>
        {currentStatus ? 'Membre Actif' : 'Membre Adhérent'}
      </Badge>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Statut Membre Actif
            </CardTitle>
            <CardDescription>
              Gestion automatique et manuelle du statut de membre actif
            </CardDescription>
          </div>
          {getStatusBadge()}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription className="text-green-700">{success}</AlertDescription>
          </Alert>
        )}

        {/* Critères d'évaluation */}
        <div className="space-y-3">
          <h4 className="font-semibold text-sm">Critères d'évaluation :</h4>
          
          {loading ? (
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <RefreshCw className="h-4 w-4 animate-spin" />
              Chargement des critères...
            </div>
          ) : criteria ? (
            <div className="grid grid-cols-1 gap-2">
              <div className="flex items-center gap-3 text-sm">
                {getCriterionIcon(criteria.hasCompletedProbation)}
                <span>Période probatoire terminée (6 mois)</span>
              </div>
              
              <div className="flex items-center gap-3 text-sm">
                {getCriterionIcon(criteria.isUpToDateWithQuarterlyCotisation)}
                <CreditCard className="h-4 w-4" />
                <span>Cotisations trimestrielles à jour</span>
              </div>
              
              <div className="flex items-center gap-3 text-sm">
                {getCriterionIcon(criteria.isUpToDateWithExceptionalCotisation)}
                <CreditCard className="h-4 w-4" />
                <span>Cotisations exceptionnelles à jour</span>
              </div>
              
              <div className="flex items-center gap-3 text-sm">
                {getCriterionIcon(criteria.hasActiveParticipation)}
                <Activity className="h-4 w-4" />
                <span>Participation active (90 derniers jours)</span>
              </div>
              
              <div className="flex items-center gap-3 text-sm">
                {getCriterionIcon(criteria.withinGracePeriod)}
                <Clock className="h-4 w-4" />
                <span>Dans la période de grâce (1 an)</span>
              </div>
            </div>
          ) : (
            <div className="text-sm text-gray-500">Aucune donnée disponible</div>
          )}
        </div>

        {canEdit && (
          <div className="space-y-4 pt-4 border-t">
            <h4 className="font-semibold text-sm">Actions administratives :</h4>
            
            {/* Mode automatique */}
            <div className="space-y-3">
              <Button
                onClick={handleAutoUpdate}
                disabled={loading}
                variant="outline"
                size="sm"
                className="w-full"
              >
                {loading ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4 mr-2" />
                )}
                Mettre à jour automatiquement
              </Button>
            </div>

            {/* Mode manuel */}
            <div className="space-y-3 p-3 border rounded-lg bg-gray-50">
              <div className="flex items-center space-x-2">
                <Switch
                  id="manual-mode"
                  checked={isManualMode}
                  onCheckedChange={setIsManualMode}
                />
                <Label htmlFor="manual-mode" className="text-sm font-medium">
                  Gestion manuelle
                </Label>
              </div>

              {isManualMode && (
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="manual-status"
                      checked={manualStatus}
                      onCheckedChange={setManualStatus}
                    />
                    <Label htmlFor="manual-status" className="text-sm">
                      {manualStatus ? 'Membre Actif' : 'Membre Adhérent'}
                    </Label>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="manual-notes" className="text-sm">
                      Notes (optionnel) :
                    </Label>
                    <Textarea
                      id="manual-notes"
                      value={manualNotes}
                      onChange={(e) => setManualNotes(e.target.value)}
                      placeholder="Raison de la modification manuelle..."
                      rows={3}
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={handleManualSet}
                      disabled={loading}
                      size="sm"
                    >
                      Appliquer manuellement
                    </Button>
                    
                    {manualOverride && (
                      <Button
                        onClick={handleRemoveOverride}
                        disabled={loading}
                        variant="outline"
                        size="sm"
                      >
                        Retirer override
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {manualOverride && notes && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm font-medium text-yellow-800">Note actuelle :</p>
                <p className="text-sm text-yellow-700 mt-1">{notes}</p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
