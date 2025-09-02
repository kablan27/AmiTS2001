
'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FileText, 
  Upload, 
  Download, 
  Search, 
  Filter, 
  Calendar,
  User,
  Eye,
  Edit,
  Trash2,
  FileImage,
  FileVideo,
  File,
  Loader2
} from 'lucide-react';
import Link from 'next/link';
import { DocumentCard } from '@/components/documents/DocumentCard';
import { UploadDocumentDialog } from '@/components/documents/UploadDocumentDialog';
import { toast } from 'react-hot-toast';

export default function DocumentsPage() {
  const { data: session, status } = useSession();
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [visibilityFilter, setVisibilityFilter] = useState('all');

  // Redirection si non authentifié
  useEffect(() => {
    if (status === 'loading') return;
    
    if (!session || (!session.user?.isValidMember && !session.user?.isSystemAdmin)) {
      redirect('/auth/signin');
    }
  }, [session, status]);

  // Chargement des documents
  useEffect(() => {
    if (status === 'loading' || !session) return;
    
    fetchDocuments();
  }, [session, status]);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/documents');
      const data = await response.json();
      
      if (response.ok) {
        setDocuments(data.documents || []);
      } else {
        toast.error('Erreur lors du chargement des documents');
      }
    } catch (error) {
      console.error('Error fetching documents:', error);
      toast.error('Erreur lors du chargement des documents');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadSuccess = () => {
    // Recharger la liste des documents après un upload réussi
    fetchDocuments();
  };

  // Filtrage des documents
  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || doc.category === categoryFilter;
    const matchesVisibility = visibilityFilter === 'all' || doc.visibility === visibilityFilter;
    
    return matchesSearch && matchesCategory && matchesVisibility;
  });

  if (status === 'loading' || loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!session) {
    return null;
  }



  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Documents</h1>
          <p className="text-gray-600 mt-2">
            Gérez et accédez aux documents de l'association
          </p>
        </div>
        <Button 
          className="bg-blue-600 hover:bg-blue-700"
          onClick={() => setUploadDialogOpen(true)}
        >
          <Upload className="h-4 w-4 mr-2" />
          Télécharger un document
        </Button>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <FileText className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Documents</p>
                <p className="text-2xl font-bold text-gray-900">{filteredDocuments.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Download className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Téléchargements</p>
                <p className="text-2xl font-bold text-gray-900">
                  {filteredDocuments.reduce((sum, doc) => sum + (doc.downloads || 0), 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Eye className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Documents Publics</p>
                <p className="text-2xl font-bold text-gray-900">
                  {filteredDocuments.filter(d => d.visibility === 'PUBLIC').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Upload className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Ce mois</p>
                <p className="text-2xl font-bold text-gray-900">
                  {filteredDocuments.filter(d => {
                    const uploadDate = new Date(d.uploadDate);
                    const now = new Date();
                    return uploadDate.getMonth() === now.getMonth() && 
                           uploadDate.getFullYear() === now.getFullYear();
                  }).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Onglets par type */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="all">Tous</TabsTrigger>
          <TabsTrigger value="REGULATION">Règlements</TabsTrigger>
          <TabsTrigger value="FINANCIAL">Finances</TabsTrigger>
          <TabsTrigger value="MEETING">Assemblées</TabsTrigger>
          <TabsTrigger value="FORM">Formulaires</TabsTrigger>
          <TabsTrigger value="MEDIA">Médias</TabsTrigger>
        </TabsList>

        {/* Filtres et recherche */}
        <Card className="mt-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input 
                  placeholder="Rechercher un document..." 
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes</SelectItem>
                    <SelectItem value="Administration">Administration</SelectItem>
                    <SelectItem value="Finances">Finances</SelectItem>
                    <SelectItem value="Assemblées">Assemblées</SelectItem>
                    <SelectItem value="Adhésion">Adhésion</SelectItem>
                    <SelectItem value="Événements">Événements</SelectItem>
                    <SelectItem value="Communication">Communication</SelectItem>
                    <SelectItem value="Projets">Projets</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={visibilityFilter} onValueChange={setVisibilityFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Visibilité" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes</SelectItem>
                    <SelectItem value="PUBLIC">Public</SelectItem>
                    <SelectItem value="MEMBERS">Membres</SelectItem>
                    <SelectItem value="RESTRICTED">Restreint</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <TabsContent value="all" className="space-y-4">
          {filteredDocuments.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-gray-500">
                <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p>Aucun document trouvé</p>
                {searchTerm || categoryFilter !== 'all' || visibilityFilter !== 'all' ? (
                  <p className="text-sm mt-2">Essayez d'ajuster vos filtres de recherche</p>
                ) : (
                  <p className="text-sm mt-2">Commencez par télécharger votre premier document</p>
                )}
              </CardContent>
            </Card>
          ) : (
            filteredDocuments.map((doc) => (
              <Card key={doc.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <DocumentCard 
                    document={doc} 
                    userCanEdit={session.user?.isSystemAdmin || doc.uploadedBy === session.user?.firstName}
                  />
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        {/* Autres onglets avec filtrage */}
        {['REGULATION', 'FINANCIAL', 'MEETING', 'FORM', 'MEDIA'].map((type) => (
          <TabsContent key={type} value={type} className="space-y-4">
            {filteredDocuments
              .filter(doc => doc.type === type)
              .length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center text-gray-500">
                    <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                    <p>Aucun document de ce type trouvé</p>
                  </CardContent>
                </Card>
              ) : (
                filteredDocuments
                  .filter(doc => doc.type === type)
                  .map((doc) => (
                    <Card key={doc.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-6">
                        <DocumentCard 
                          document={doc} 
                          userCanEdit={session.user?.isSystemAdmin || doc.uploadedBy === session.user?.firstName}
                        />
                      </CardContent>
                    </Card>
                  ))
              )}
          </TabsContent>
        ))}
      </Tabs>

      {/* Dialog d'upload */}
      <UploadDocumentDialog
        open={uploadDialogOpen}
        onOpenChange={setUploadDialogOpen}
        onUploadSuccess={handleUploadSuccess}
      />
    </div>
  );
}
