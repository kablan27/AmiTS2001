

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Eye,
  Download, 
  Edit, 
  Trash2,
  Share,
  Calendar,
  User,
  FileText,
  FileImage,
  FileVideo,
  File,
  ExternalLink
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'react-hot-toast';
import { ShareDocumentDialog } from './ShareDocumentDialog';

interface Document {
  id: string;
  name: string;
  type: string;
  category: string;
  size: string;
  format: string;
  uploadedBy: string;
  uploadDate: string;
  downloads: number;
  visibility: string;
  description: string;
}

interface DocumentCardProps {
  document: Document;
  userCanEdit?: boolean;
}

export function DocumentCard({ document, userCanEdit = false }: DocumentCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);

  const getTypeIcon = (format: string) => {
    switch (format.toLowerCase()) {
      case 'pdf':
        return <FileText className="h-5 w-5 text-red-600" />;
      case 'jpg':
      case 'png':
      case 'jpeg':
        return <FileImage className="h-5 w-5 text-green-600" />;
      case 'mp4':
      case 'avi':
        return <FileVideo className="h-5 w-5 text-purple-600" />;
      default:
        return <File className="h-5 w-5 text-gray-600" />;
    }
  };

  const getVisibilityBadge = (visibility: string) => {
    switch (visibility) {
      case 'PUBLIC':
        return <Badge className="bg-green-100 text-green-800">Public</Badge>;
      case 'MEMBERS':
        return <Badge className="bg-blue-100 text-blue-800">Membres</Badge>;
      case 'RESTRICTED':
        return <Badge className="bg-orange-100 text-orange-800">Restreint</Badge>;
      default:
        return <Badge variant="outline">{visibility}</Badge>;
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      'Administration': 'bg-purple-100 text-purple-800',
      'Finances': 'bg-green-100 text-green-800',
      'Assemblées': 'bg-blue-100 text-blue-800',
      'Adhésion': 'bg-orange-100 text-orange-800',
      'Événements': 'bg-pink-100 text-pink-800',
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  const handlePreview = () => {
    window.open(`/api/documents/${document.id}/preview`, '_blank');
    toast.success('Ouverture de la prévisualisation...');
  };

  const handleDownload = async () => {
    try {
      toast.loading('Téléchargement en cours...', { id: 'download' });
      
      const response = await fetch(`/api/documents/${document.id}/download`);
      
      if (!response.ok) {
        throw new Error('Erreur lors du téléchargement');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = window.document.createElement('a');
      a.href = url;
      a.download = `${document.name}.${document.format.toLowerCase()}`;
      window.document.body.appendChild(a);
      a.click();
      window.document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      toast.success('Document téléchargé avec succès !', { id: 'download' });
    } catch (error) {
      console.error('Error downloading document:', error);
      toast.error('Erreur lors du téléchargement', { id: 'download' });
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer le document "${document.name}" ?`)) {
      return;
    }

    try {
      setIsDeleting(true);
      toast.loading('Suppression en cours...', { id: 'delete' });

      const response = await fetch(`/api/documents/${document.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la suppression');
      }

      toast.success('Document supprimé avec succès !', { id: 'delete' });
      // Ici, on pourrait déclencher un rechargement de la liste des documents
      window.location.reload();
    } catch (error) {
      console.error('Error deleting document:', error);
      toast.error('Erreur lors de la suppression', { id: 'delete' });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-4">
          <div className="mt-1">
            {getTypeIcon(document.format)}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {document.name}
            </h3>
            <p className="text-gray-600 text-sm mb-3">
              {document.description}
            </p>
            <div className="flex flex-wrap gap-2 mb-3">
              <Badge className={getCategoryColor(document.category)}>
                {document.category}
              </Badge>
              {getVisibilityBadge(document.visibility)}
              <Badge variant="outline" className="bg-gray-50">
                {document.format} • {document.size}
              </Badge>
            </div>
            <div className="flex items-center text-sm text-gray-500 space-x-4">
              <div className="flex items-center">
                <User className="h-4 w-4 mr-1" />
                {document.uploadedBy}
              </div>
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-1" />
                {new Date(document.uploadDate).toLocaleDateString('fr-FR')}
              </div>
              <div className="flex items-center">
                <Download className="h-4 w-4 mr-1" />
                {document.downloads} téléchargements
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2 ml-4">
          <Button variant="ghost" size="sm" asChild title="Voir les détails">
            <Link href={`/dashboard/documents/${document.id}`}>
              <ExternalLink className="h-4 w-4" />
            </Link>
          </Button>
          <Button variant="ghost" size="sm" onClick={handlePreview} title="Prévisualiser">
            <Eye className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={handleDownload} title="Télécharger">
            <Download className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setShareDialogOpen(true)}
            title="Partager"
          >
            <Share className="h-4 w-4" />
          </Button>
          {userCanEdit && (
            <>
              <Button variant="ghost" size="sm" asChild title="Modifier">
                <Link href={`/dashboard/documents/${document.id}/edit`}>
                  <Edit className="h-4 w-4" />
                </Link>
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-red-600 hover:text-red-700"
                onClick={handleDelete}
                disabled={isDeleting}
                title="Supprimer"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      </div>

      <ShareDocumentDialog 
        document={document}
        open={shareDialogOpen}
        onOpenChange={setShareDialogOpen}
      />
    </>
  );
}
