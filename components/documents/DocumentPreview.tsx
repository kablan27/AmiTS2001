

'use client';

import { Button } from '@/components/ui/button';
import { 
  Eye,
  Download, 
  FileText,
  FileImage,
  FileVideo,
  File
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface DocumentPreviewProps {
  document: {
    id: string;
    name: string;
    format: string;
  };
}

export function DocumentPreview({ document }: DocumentPreviewProps) {
  const getTypeIcon = (format: string) => {
    switch (format.toLowerCase()) {
      case 'pdf':
        return <FileText className="h-16 w-16 text-gray-400" />;
      case 'jpg':
      case 'png':
      case 'jpeg':
        return <FileImage className="h-16 w-16 text-gray-400" />;
      case 'mp4':
      case 'avi':
        return <FileVideo className="h-16 w-16 text-gray-400" />;
      default:
        return <File className="h-16 w-16 text-gray-400" />;
    }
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

  if (document.format.toLowerCase() === 'pdf') {
    return (
      <div className="border rounded-lg p-8 text-center bg-gray-50">
        <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Prévisualisation PDF</h3>
        <p className="text-gray-600 mb-4">
          Cliquez sur "Prévisualiser" pour ouvrir le document dans un nouvel onglet
        </p>
        <div className="flex gap-2 justify-center">
          <Button onClick={handlePreview}>
            <Eye className="h-4 w-4 mr-2" />
            Ouvrir le PDF
          </Button>
          <Button variant="outline" onClick={handleDownload}>
            <Download className="h-4 w-4 mr-2" />
            Télécharger
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="border rounded-lg p-8 text-center bg-gray-50">
      <div className="mx-auto mb-4">
        {getTypeIcon(document.format)}
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2 mt-4">
        Fichier {document.format.toUpperCase()}
      </h3>
      <p className="text-gray-600 mb-4">
        Téléchargez le fichier pour le consulter
      </p>
      <Button onClick={handleDownload}>
        <Download className="h-4 w-4 mr-2" />
        Télécharger
      </Button>
    </div>
  );
}
