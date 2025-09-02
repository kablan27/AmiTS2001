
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
import { 
  Upload, 
  FileText, 
  X,
  AlertTriangle
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface UploadDocumentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUploadSuccess?: () => void;
}

export function UploadDocumentDialog({ open, onOpenChange, onUploadSuccess }: UploadDocumentDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    type: '',
    visibility: 'MEMBERS'
  });
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleFileSelect = (selectedFile: File) => {
    // Validation de la taille (max 50MB)
    if (selectedFile.size > 50 * 1024 * 1024) {
      toast.error('Le fichier ne peut pas dépasser 50 MB');
      return;
    }

    // Validation du type de fichier
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'image/jpeg',
      'image/png',
      'image/gif',
      'video/mp4',
      'video/avi',
      'application/zip',
      'application/x-zip-compressed'
    ];

    if (!allowedTypes.includes(selectedFile.type)) {
      toast.error('Type de fichier non autorisé. Formats autorisés : PDF, Word, Excel, Images, Vidéos, ZIP');
      return;
    }

    setFile(selectedFile);
    
    // Pré-remplir le nom si pas déjà défini
    if (!formData.name) {
      const nameWithoutExtension = selectedFile.name.replace(/\.[^/.]+$/, '');
      setFormData(prev => ({ ...prev, name: nameWithoutExtension }));
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Veuillez sélectionner un fichier');
      return;
    }

    if (!formData.name.trim()) {
      toast.error('Veuillez saisir un nom pour le document');
      return;
    }

    if (!formData.category) {
      toast.error('Veuillez sélectionner une catégorie');
      return;
    }

    if (!formData.type) {
      toast.error('Veuillez sélectionner un type de document');
      return;
    }

    try {
      setIsUploading(true);
      toast.loading('Upload en cours...', { id: 'upload' });

      const uploadFormData = new FormData();
      uploadFormData.append('file', file);
      uploadFormData.append('name', formData.name.trim());
      uploadFormData.append('description', formData.description.trim());
      uploadFormData.append('category', formData.category);
      uploadFormData.append('type', formData.type);
      uploadFormData.append('visibility', formData.visibility);

      const response = await fetch('/api/documents/upload', {
        method: 'POST',
        body: uploadFormData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de l\'upload');
      }

      toast.success('Document uploadé avec succès !', { id: 'upload' });
      
      // Réinitialiser le formulaire
      resetForm();
      onOpenChange(false);
      
      // Notifier le parent pour rafraîchir la liste
      if (onUploadSuccess) {
        onUploadSuccess();
      }
      
    } catch (error: any) {
      console.error('Error uploading document:', error);
      toast.error(error.message, { id: 'upload' });
    } finally {
      setIsUploading(false);
    }
  };

  const resetForm = () => {
    setFile(null);
    setFormData({
      name: '',
      description: '',
      category: '',
      type: '',
      visibility: 'MEMBERS'
    });
  };

  const removeFile = () => {
    setFile(null);
  };

  return (
    <Dialog open={open} onOpenChange={(open) => {
      onOpenChange(open);
      if (!open) resetForm();
    }}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Télécharger un document
          </DialogTitle>
          <DialogDescription>
            Ajoutez un nouveau document à la bibliothèque de l'association.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Zone de drop de fichier */}
          {!file ? (
            <Card
              className={`border-2 border-dashed transition-colors ${
                dragActive 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
            >
              <CardContent className="p-8 text-center">
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-900 mb-2">
                  Glissez-déposez votre fichier ici
                </p>
                <p className="text-gray-600 mb-4">
                  ou cliquez pour sélectionner un fichier
                </p>
                <Input
                  type="file"
                  onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                  className="hidden"
                  id="file-upload"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.mp4,.avi,.zip"
                />
                <Label htmlFor="file-upload" className="cursor-pointer">
                  <Button variant="outline" asChild>
                    <span>Sélectionner un fichier</span>
                  </Button>
                </Label>
                <p className="text-xs text-gray-500 mt-2">
                  Formats autorisés : PDF, Word, Excel, Images, Vidéos, ZIP (max 50 MB)
                </p>
              </CardContent>
            </Card>
          ) : (
            /* Fichier sélectionné */
            <Card>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <FileText className="h-8 w-8 text-blue-600 mt-1" />
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{file.name}</p>
                      <p className="text-sm text-gray-600">{formatFileSize(file.size)}</p>
                      <p className="text-xs text-gray-500">{file.type}</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={removeFile}
                    className="text-red-600 hover:text-red-700"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Formulaire de métadonnées */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nom du document *</Label>
              <Input
                id="name"
                placeholder="Nom du document"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Catégorie *</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionnez une catégorie" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Administration">Administration</SelectItem>
                  <SelectItem value="Finances">Finances</SelectItem>
                  <SelectItem value="Assemblées">Assemblées</SelectItem>
                  <SelectItem value="Adhésion">Adhésion</SelectItem>
                  <SelectItem value="Événements">Événements</SelectItem>
                  <SelectItem value="Communication">Communication</SelectItem>
                  <SelectItem value="Projets">Projets</SelectItem>
                  <SelectItem value="Autre">Autre</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Type de document *</Label>
              <Select value={formData.type} onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionnez un type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="REGULATION">Règlement</SelectItem>
                  <SelectItem value="FINANCIAL">Document financier</SelectItem>
                  <SelectItem value="MEETING">Assemblée/Réunion</SelectItem>
                  <SelectItem value="FORM">Formulaire</SelectItem>
                  <SelectItem value="MEDIA">Média</SelectItem>
                  <SelectItem value="REPORT">Rapport</SelectItem>
                  <SelectItem value="CONTRACT">Contrat</SelectItem>
                  <SelectItem value="OTHER">Autre</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="visibility">Visibilité</Label>
              <Select value={formData.visibility} onValueChange={(value) => setFormData(prev => ({ ...prev, visibility: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionnez la visibilité" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PUBLIC">Public (tous)</SelectItem>
                  <SelectItem value="MEMBERS">Membres uniquement</SelectItem>
                  <SelectItem value="RESTRICTED">Restreint (admin uniquement)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Description du document (optionnel)"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
            />
          </div>

          {/* Avertissement sécurité */}
          <Card className="bg-yellow-50 border-yellow-200">
            <CardContent className="p-4">
              <div className="flex gap-3">
                <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-yellow-800">Important :</p>
                  <p className="text-yellow-700 mt-1">
                    Assurez-vous de ne pas uploader de documents contenant des informations sensibles 
                    ou personnelles si vous choisissez la visibilité "Public".
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button 
            onClick={handleUpload} 
            disabled={isUploading || !file}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isUploading ? 'Upload...' : 'Télécharger'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
