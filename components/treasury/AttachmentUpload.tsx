
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Upload, 
  X, 
  FileText, 
  Image, 
  FileIcon,
  Download,
  Trash2,
  Check,
  AlertCircle,
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface Attachment {
  id: string;
  fileName: string;
  originalName?: string;
  fileSize: number;
  fileType: string;
  filePath: string;
  uploadedBy: {
    firstName: string;
    lastName: string;
  };
  createdAt: string;
}

interface AttachmentUploadProps {
  transactionId: string;
  attachments: Attachment[];
  onAttachmentAdded?: (attachment: Attachment) => void;
  onAttachmentDeleted?: (attachmentId: string) => void;
  canEdit?: boolean;
}

export function AttachmentUpload({ 
  transactionId, 
  attachments, 
  onAttachmentAdded,
  onAttachmentDeleted,
  canEdit = false 
}: AttachmentUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [uploadMessage, setUploadMessage] = useState('');

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setUploadStatus('error');
        setUploadMessage('Le fichier est trop volumineux (maximum 5MB)');
        return;
      }

      // Check file type
      const allowedTypes = [
        'application/pdf',
        'image/jpeg',
        'image/png',
        'image/webp',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ];

      if (!allowedTypes.includes(file.type)) {
        setUploadStatus('error');
        setUploadMessage('Type de fichier non supporté. Formats autorisés : PDF, Images, Word');
        return;
      }

      setSelectedFile(file);
      setUploadStatus('idle');
      setUploadMessage('');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    setUploadStatus('idle');

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const response = await fetch(`/api/treasury/transactions/${transactionId}/attachments`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setUploadStatus('success');
        setUploadMessage('Pièce justificative ajoutée avec succès');
        setSelectedFile(null);
        
        // Reset file input
        const fileInput = document.getElementById('file-upload') as HTMLInputElement;
        if (fileInput) {
          fileInput.value = '';
        }

        if (onAttachmentAdded && data.attachment) {
          onAttachmentAdded(data.attachment);
        }
      } else {
        const errorData = await response.json();
        setUploadStatus('error');
        setUploadMessage(errorData.error || 'Erreur lors de l\'upload');
      }
    } catch (error) {
      setUploadStatus('error');
      setUploadMessage('Erreur lors de l\'upload du fichier');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (attachmentId: string) => {
    try {
      const response = await fetch(`/api/treasury/transactions/${transactionId}/attachments/${attachmentId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        if (onAttachmentDeleted) {
          onAttachmentDeleted(attachmentId);
        }
      }
    } catch (error) {
      console.error('Error deleting attachment:', error);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) {
      return <Image className="h-5 w-5 text-blue-500" />;
    } else if (fileType === 'application/pdf') {
      return <FileText className="h-5 w-5 text-red-500" />;
    } else {
      return <FileIcon className="h-5 w-5 text-gray-500" />;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Pièces justificatives
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Upload Form */}
        {canEdit && (
          <div className="space-y-4">
            <div>
              <Label htmlFor="file-upload">Ajouter une pièce justificative</Label>
              <Input
                id="file-upload"
                type="file"
                onChange={handleFileSelect}
                accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
                className="mt-1"
              />
              <p className="text-xs text-gray-500 mt-1">
                Formats autorisés : PDF, Images, Word (max 5MB)
              </p>
            </div>

            {selectedFile && (
              <div className="flex items-center justify-between p-3 border rounded-lg bg-gray-50">
                <div className="flex items-center gap-3">
                  {getFileIcon(selectedFile.type)}
                  <div>
                    <div className="text-sm font-medium">{selectedFile.name}</div>
                    <div className="text-xs text-gray-500">
                      {formatFileSize(selectedFile.size)}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={handleUpload}
                    disabled={uploading}
                  >
                    {uploading ? (
                      <>
                        <Upload className="h-4 w-4 mr-2 animate-spin" />
                        Upload...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 mr-2" />
                        Upload
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedFile(null)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {uploadStatus !== 'idle' && (
              <Alert className={uploadStatus === 'success' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
                {uploadStatus === 'success' ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-red-600" />
                )}
                <AlertDescription className={uploadStatus === 'success' ? 'text-green-800' : 'text-red-800'}>
                  {uploadMessage}
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}

        {/* Attachments List */}
        {attachments.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-700">Fichiers joints ({attachments.length})</h4>
            {attachments.map((attachment) => (
              <div key={attachment.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  {getFileIcon(attachment.fileType)}
                  <div>
                    <div className="text-sm font-medium">
                      {attachment.originalName || attachment.fileName}
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatFileSize(attachment.fileSize)} • 
                      Ajouté par {attachment.uploadedBy.firstName} {attachment.uploadedBy.lastName} • 
                      {new Date(attachment.createdAt).toLocaleDateString('fr-FR')}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" asChild>
                    <a href={attachment.filePath} download target="_blank" rel="noopener noreferrer">
                      <Download className="h-4 w-4" />
                    </a>
                  </Button>
                  {canEdit && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(attachment.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {attachments.length === 0 && !canEdit && (
          <div className="text-center py-8 text-gray-500">
            <FileText className="h-12 w-12 mx-auto mb-2 text-gray-300" />
            <p>Aucune pièce justificative</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
