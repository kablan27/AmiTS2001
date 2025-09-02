

import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  ArrowLeft, 
  FileText, 
  Download, 
  Calendar, 
  User,
  Eye,
  Edit,
  Trash2,
  Share,
  FileImage,
  FileVideo,
  File,
  ExternalLink
} from 'lucide-react';
import Link from 'next/link';
import { DocumentActions } from '@/components/documents/DocumentActions';
import { DocumentPreview } from '@/components/documents/DocumentPreview';
import { prisma } from '@/lib/prisma';

// Fonction pour obtenir les détails d'un document depuis la base de données
async function getDocumentDetails(id: string) {
  try {
    console.log('🔍 Récupération des détails du document:', id);

    const document = await prisma.document.findUnique({
      where: { id },
      include: {
        uploadedBy: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    if (!document) {
      console.log('❌ Document non trouvé:', id);
      return null;
    }

    console.log('✅ Document trouvé:', document.title);

    // Format du fichier pour l'affichage
    const formatSize = (bytes: number) => {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    // Transformer les données pour l'interface
    const documentFormatted = {
      id: document.id,
      name: document.title,
      title: document.title,
      description: document.description || 'Aucune description disponible',
      fullDescription: document.description || 'Aucune description détaillée disponible',
      type: document.type,
      category: document.category || 'Non classé',
      size: document.fileSize ? formatSize(document.fileSize) : 'Inconnu',
      format: document.fileName ? document.fileName.split('.').pop()?.toUpperCase() || 'Inconnu' : 'Inconnu',
      uploadedBy: `${document.uploadedBy.firstName} ${document.uploadedBy.lastName}`,
      uploadDate: document.createdAt.toISOString(),
      lastUpdated: document.updatedAt.toISOString(),
      downloads: 0, // À implémenter avec un système de tracking
      visibility: document.isPublic ? 'PUBLIC' : 'MEMBERS',
      downloadUrl: `/api/documents/${document.id}/download`,
      previewUrl: `/api/documents/${document.id}/preview`,
      tags: document.tags || [],
      allowedRoles: document.allowedRoles || [],
      eventDate: document.eventDate?.toISOString() || null,
      // Données supplémentaires pour l'affichage détaillé
      version: '1.0', // À ajouter au schéma si nécessaire
      approvedBy: null, // À ajouter au schéma si nécessaire
      approvalDate: null, // À ajouter au schéma si nécessaire
      relatedDocuments: [] as Array<{id: string, name: string, type: string}>, // À implémenter avec une relation
      downloadHistory: [] as Array<{date: string, user: string}>, // À implémenter avec un système de tracking
    };

    return documentFormatted;
  } catch (error) {
    console.error('❌ Erreur lors de la récupération du document:', error);
    return null;
  }
}

interface PageProps {
  params: { id: string }
}

export default async function DocumentDetailsPage({ params }: PageProps) {
  const session = await getServerSession(authOptions);
  
  if (!session || (!session.user?.isValidMember && !session.user?.isSystemAdmin)) {
    redirect('/auth/signin');
  }

  const document = await getDocumentDetails(params.id);

  if (!document) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <FileText className="h-16 w-16 text-gray-400 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Document introuvable</h2>
        <p className="text-gray-600 mb-4">Le document que vous cherchez n'existe pas ou a été supprimé.</p>
        <Button asChild>
          <Link href="/dashboard/documents">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour aux documents
          </Link>
        </Button>
      </div>
    );
  }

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

  const formatFileSize = (size: string) => {
    return size;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/documents">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{document.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              {getVisibilityBadge(document.visibility)}
              <Badge className={getCategoryColor(document.category)}>
                {document.category}
              </Badge>
            </div>
          </div>
        </div>
        
        <DocumentActions 
          document={document} 
          userCanEdit={session.user?.isSystemAdmin || document.uploadedBy === session.user?.firstName}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Document Information */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {getTypeIcon(document.format)}
                Aperçu du document
              </CardTitle>
            </CardHeader>
            <CardContent>
              <DocumentPreview document={document} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                {document.fullDescription || document.description}
              </p>
            </CardContent>
          </Card>

          {document.tags && document.tags.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Mots-clés</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {document.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      #{tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {document.relatedDocuments && document.relatedDocuments.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Documents associés</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {document.relatedDocuments.map((relatedDoc) => (
                    <div key={relatedDoc.id} className="flex items-center justify-between p-2 border rounded">
                      <div className="flex items-center gap-2">
                        {getTypeIcon('pdf')}
                        <span className="text-sm font-medium">{relatedDoc.name}</span>
                      </div>
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/dashboard/documents/${relatedDoc.id}`}>
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Historique des téléchargements récents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {document.downloadHistory.map((entry, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <span>{entry.user}</span>
                    <span className="text-gray-500">
                      {new Date(entry.date).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Document Details Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informations du fichier</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                {getTypeIcon(document.format)}
                <div>
                  <div className="font-medium">{document.format.toUpperCase()}</div>
                  <div className="text-sm text-gray-600">{formatFileSize(document.size)}</div>
                </div>
              </div>
              
              <Separator />
              
              <div className="flex items-center gap-3">
                <Download className="h-5 w-5 text-blue-600" />
                <div>
                  <div className="font-medium">{document.downloads} téléchargements</div>
                  <div className="text-sm text-gray-600">Depuis sa publication</div>
                </div>
              </div>
              
              <Separator />
              
              <div className="flex items-center gap-3">
                <Eye className="h-5 w-5 text-green-600" />
                <div>
                  <div className="font-medium">{document.visibility === 'PUBLIC' ? 'Public' : 'Privé'}</div>
                  <div className="text-sm text-gray-600">Niveau de visibilité</div>
                </div>
              </div>
              
              {document.version && (
                <>
                  <Separator />
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-purple-600" />
                    <div>
                      <div className="font-medium">Version {document.version}</div>
                      <div className="text-sm text-gray-600">Version actuelle</div>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Informations de publication</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-orange-600" />
                <div>
                  <div className="font-medium">{document.uploadedBy}</div>
                  <div className="text-sm text-gray-600">Publié par</div>
                </div>
              </div>
              
              <Separator />
              
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-blue-600" />
                <div>
                  <div className="font-medium">
                    {new Date(document.uploadDate).toLocaleDateString('fr-FR')}
                  </div>
                  <div className="text-sm text-gray-600">Date de publication</div>
                </div>
              </div>
              
              {document.lastUpdated && document.lastUpdated !== document.uploadDate && (
                <>
                  <Separator />
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-purple-600" />
                    <div>
                      <div className="font-medium">
                        {new Date(document.lastUpdated).toLocaleDateString('fr-FR')}
                      </div>
                      <div className="text-sm text-gray-600">Dernière modification</div>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {document.approvedBy && (
            <Card>
              <CardHeader>
                <CardTitle>Approbation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                    <span className="font-medium text-green-600">Document approuvé</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    Par {document.approvedBy}
                  </div>
                  {document.approvalDate && (
                    <div className="text-sm text-gray-600">
                      Le {new Date(document.approvalDate).toLocaleDateString('fr-FR')}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
