
'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Alert, AlertDescription } from './ui/alert'
import { CheckCircle, AlertCircle, RefreshCw, Users, Settings } from 'lucide-react'
import { Badge } from './ui/badge'

interface BulkUpdateResult {
  processed: number
  activated: number
  deactivated: number
  errors: string[]
}

export default function BulkActiveMemberUpdate() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<BulkUpdateResult | null>(null)
  const [error, setError] = useState('')

  const handleBulkUpdate = async () => {
    try {
      setLoading(true)
      setError('')
      setResult(null)

      const response = await fetch('/api/members/active-status/bulk-update', {
        method: 'POST',
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Erreur lors de la mise à jour')
      }

      const data = await response.json()
      setResult(data)

    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Mise à jour en masse
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-3">
          <p className="text-sm text-gray-600">
            Cette action met à jour automatiquement le statut de tous les membres 
            en fonction des critères définis dans les statuts de l'association.
          </p>
          
          <Button
            onClick={handleBulkUpdate}
            disabled={loading}
            className="w-full"
          >
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Mise à jour en cours...
              </>
            ) : (
              <>
                <Users className="h-4 w-4 mr-2" />
                Mettre à jour tous les membres
              </>
            )}
          </Button>
        </div>

        {result && (
          <div className="space-y-3 pt-4 border-t">
            <h4 className="font-semibold text-sm">Résultats de la mise à jour :</h4>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{result.processed}</div>
                <div className="text-xs text-gray-500">Membres traités</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{result.activated}</div>
                <div className="text-xs text-gray-500">Activés</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">{result.deactivated}</div>
                <div className="text-xs text-gray-500">Désactivés</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{result.errors.length}</div>
                <div className="text-xs text-gray-500">Erreurs</div>
              </div>
            </div>

            {result.errors.length > 0 && (
              <div className="space-y-2">
                <h5 className="font-medium text-sm text-red-600">Erreurs rencontrées :</h5>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {result.errors.map((error, index) => (
                    <Badge key={index} variant="destructive" className="text-xs">
                      {error}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription className="text-green-700">
                Mise à jour terminée avec succès
              </AlertDescription>
            </Alert>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
