

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  AccessibleDialog as Dialog,
  AccessibleDialogContent as DialogContent,
  AccessibleDialogDescription as DialogDescription,
  AccessibleDialogHeader as DialogHeader,
  AccessibleDialogTitle as DialogTitle,
} from '@/components/ui/accessible-dialog';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Share, 
  Mail, 
  MessageSquare, 
  Link as LinkIcon,
  Copy,
  Check
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface Document {
  id: string;
  name: string;
  description: string;
}

interface ShareDocumentDialogProps {
  document: Document;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ShareDocumentDialog({ document, open, onOpenChange }: ShareDocumentDialogProps) {
  const [shareMethod, setShareMethod] = useState<string>('email');
  const [recipients, setRecipients] = useState('');
  const [message, setMessage] = useState('');
  const [isSharing, setIsSharing] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const shareUrl_base = `${window.location.origin}/dashboard/documents/${document.id}`;

  const handleShare = async () => {
    if (!recipients && shareMethod !== 'link') {
      toast.error('Veuillez saisir au moins un destinataire');
      return;
    }

    try {
      setIsSharing(true);
      toast.loading('Partage en cours...', { id: 'share' });

      const response = await fetch(`/api/documents/${document.id}/share`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          shareMethod,
          recipients: recipients.split(',').map(r => r.trim()).filter(Boolean),
          message,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors du partage');
      }

      setShareUrl(data.shareUrl);
      toast.success(data.message || 'Document partagé avec succès !', { id: 'share' });
      
      if (shareMethod === 'link') {
        // Afficher le lien généré
        setShareUrl(shareUrl_base);
      } else {
        // Fermer la dialog après partage réussi
        setTimeout(() => {
          onOpenChange(false);
          resetForm();
        }, 2000);
      }
    } catch (error: any) {
      console.error('Error sharing document:', error);
      toast.error(error.message, { id: 'share' });
    } finally {
      setIsSharing(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl_base);
      setCopied(true);
      toast.success('Lien copié dans le presse-papiers !');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Erreur lors de la copie du lien');
    }
  };

  const resetForm = () => {
    setShareMethod('email');
    setRecipients('');
    setMessage('');
    setShareUrl('');
    setCopied(false);
  };

  return (
    <Dialog open={open} onOpenChange={(open) => {
      onOpenChange(open);
      if (!open) resetForm();
    }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share className="h-5 w-5" />
            Partager le document
          </DialogTitle>
          <DialogDescription>
            Partagez ce document avec d'autres membres ou générez un lien de partage.
          </DialogDescription>
        </DialogHeader>

        <Card className="mb-4">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <h4 className="font-medium text-gray-900">{document.name}</h4>
                <p className="text-sm text-gray-600 mt-1">{document.description}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="shareMethod">Méthode de partage</Label>
            <Select value={shareMethod} onValueChange={setShareMethod}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionnez une méthode" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="email">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Par email
                  </div>
                </SelectItem>
                <SelectItem value="sms">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    Par SMS
                  </div>
                </SelectItem>
                <SelectItem value="link">
                  <div className="flex items-center gap-2">
                    <LinkIcon className="h-4 w-4" />
                    Lien de partage
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {shareMethod !== 'link' && (
            <div className="space-y-2">
              <Label htmlFor="recipients">
                {shareMethod === 'email' ? 'Adresses email' : 'Numéros de téléphone'}
              </Label>
              <Input
                id="recipients"
                type={shareMethod === 'email' ? 'email' : 'tel'}
                placeholder={
                  shareMethod === 'email' 
                    ? 'email1@example.com, email2@example.com' 
                    : '+225 XX XX XX XX, +225 YY YY YY YY'
                }
                value={recipients}
                onChange={(e) => setRecipients(e.target.value)}
              />
              <p className="text-xs text-gray-500">
                Séparez plusieurs destinataires par des virgules
              </p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="message">Message personnalisé (optionnel)</Label>
            <Textarea
              id="message"
              placeholder="Ajoutez un message personnel..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
            />
          </div>

          {shareMethod === 'link' && (
            <div className="space-y-2">
              <Label>Lien de partage</Label>
              <div className="flex gap-2">
                <Input
                  value={shareUrl_base}
                  readOnly
                  className="flex-1"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopyLink}
                  className="shrink-0"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
              <p className="text-xs text-gray-500">
                Ce lien permet d'accéder directement au document
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button onClick={handleShare} disabled={isSharing}>
            {isSharing ? 'Partage...' : 'Partager'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
