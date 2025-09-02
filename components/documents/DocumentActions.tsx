

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Eye,
  Download, 
  Edit, 
  Trash2,
  Share
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { ShareDocumentDialog } from './ShareDocumentDialog';

interface Document {
  id: string;
  name: string;
  description: string;
  format: string;
  uploadedBy: string;
}

interface DocumentActionsProps {
  document: Document;
  userCanEdit?: boolean;
}

export function DocumentActions({ document, userCanEdit = false }: DocumentActionsProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);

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
      router.push('/dashboard/documents');
    } catch (error) {
      console.error('Error deleting document:', error);
      toast.error('Erreur lors de la suppression', { id: 'delete' });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={handlePreview}>
          <Eye className="h-4 w-4 mr-2" />
          Prévisualiser
        </Button>
        <Button size="sm" onClick={handleDownload}>
          <Download className="h-4 w-4 mr-2" />
          Télécharger
        </Button>
        <Button variant="outline" size="sm" onClick={() => setShareDialogOpen(true)}>
          <Share className="h-4 w-4 mr-2" />
          Partager
        </Button>
        {userCanEdit && (
          <>
            <Button variant="outline" size="sm">
              <Edit className="h-4 w-4 mr-2" />
              Modifier
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="text-red-600 hover:text-red-700"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Supprimer
            </Button>
          </>
        )}
      </div>

      <ShareDocumentDialog 
        document={document}
        open={shareDialogOpen}
        onOpenChange={setShareDialogOpen}
      />
    </>
  );
}
