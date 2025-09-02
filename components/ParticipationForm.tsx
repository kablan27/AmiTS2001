
'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'
import { Label } from './ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Switch } from './ui/switch'
import { Alert, AlertDescription } from './ui/alert'
import { CheckCircle, AlertCircle, Plus } from 'lucide-react'

interface ParticipationFormProps {
  memberId: string
  onSuccess?: () => void
}

const PARTICIPATION_TYPES = [
  { value: 'event', label: 'Événement' },
  { value: 'meeting', label: 'Réunion' },
  { value: 'activity', label: 'Activité' },
  { value: 'payment', label: 'Paiement cotisation' },
  { value: 'remote_opinion', label: 'Opinion/Suggestion à distance' },
  { value: 'volunteer', label: 'Bénévolat' },
  { value: 'other', label: 'Autre' }
]

export default function ParticipationForm({ memberId, onSuccess }: ParticipationFormProps) {
  const [formData, setFormData] = useState({
    type: '',
    description: '',
    isRemote: false,
    eventId: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.type) {
      setError('Le type de participation est requis')
      return
    }

    try {
      setLoading(true)
      setError('')
      setSuccess('')

      const response = await fetch('/api/members/participation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          memberId,
          type: formData.type,
          description: formData.description || undefined,
          eventId: formData.eventId || undefined,
          isRemote: formData.isRemote
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Erreur lors de l\'enregistrement')
      }

      setSuccess('Participation enregistrée avec succès')
      setFormData({
        type: '',
        description: '',
        isRemote: false,
        eventId: ''
      })

      if (onSuccess) {
        onSuccess()
      }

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
          <Plus className="h-5 w-5" />
          Enregistrer une participation
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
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

          <div className="space-y-2">
            <Label htmlFor="participation-type">Type de participation *</Label>
            <Select
              value={formData.type}
              onValueChange={(value) => setFormData({ ...formData, type: value })}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Choisir le type de participation" />
              </SelectTrigger>
              <SelectContent>
                {PARTICIPATION_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (optionnel)</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Détails sur la participation..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="event-id">ID Événement (si applicable)</Label>
            <Input
              id="event-id"
              value={formData.eventId}
              onChange={(e) => setFormData({ ...formData, eventId: e.target.value })}
              placeholder="ID de l'événement associé"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="is-remote"
              checked={formData.isRemote}
              onCheckedChange={(checked) => setFormData({ ...formData, isRemote: checked })}
            />
            <Label htmlFor="is-remote" className="text-sm">
              Participation à distance
            </Label>
          </div>

          <Button 
            type="submit" 
            disabled={loading}
            className="w-full"
          >
            {loading ? 'Enregistrement...' : 'Enregistrer la participation'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
