
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, FileText, Save, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function EditDocumentPage() {
  const params = useParams();
  const { data: session } = useSession();
  const router = useRouter();
  const { toast } = useToast();
  
  const documentId = params?.id as string;
  
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'OTHER',
    category: '',
    isPublic: false,
    tags: '',
    eventDate: ''
  });

  // Charger les données du document
  useEffect(() => {
    if (!documentId) return;
    
    const loadDocument = async () => {
      try {
        console.log('🔄 Chargement du document à éditer:', documentId);
        
        const response = await fetch(`/api/documents/${documentId}`);
        if (!response.ok) {
          throw new Error('Document non trouvé');
        }
        
        const data = await response.json();
        const document = data.document;
        
        console.log('📄 Données du document:', document);
        
        setFormData({
          title: document.title || document.name || '',
          description: document.description || '',
          type: document.type || 'OTHER',
          category: document.category || '',
          isPublic: document.visibility === 'PUBLIC' || document.isPublic || false,
          tags: Array.isArray(document.tags) ? document.tags.join(', ') : '',
          eventDate: document.eventDate ? document.eventDate.split('T')[0] : ''
        });
        
      } catch (error) {
        console.error('❌ Erreur lors du chargement:', error);
        toast({
          title: 'Erreur',
          description: 'Impossible de charger le document.',
          variant: 'destructive',
        });
        router.push('/dashboard/documents');
      } finally {
        setLoading(false);
      }
    };

    loadDocument();
  }, [documentId, router, toast]);

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!session?.user?.isSystemAdmin) {
      toast({
        title: 'Erreur',
        description: 'Vous n\'avez pas les permissions pour modifier un document.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      console.log('💾 Mise à jour du document:', documentId);
      console.log('📋 Données du formulaire:', formData);
      
      const documentData = {
        title: formData.title,
        description: formData.description,
        type: formData.type,
        category: formData.category,
        isPublic: formData.isPublic,
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag !== '') : [],
        eventDate: formData.eventDate || null,
      };

      console.log('📤 Données à envoyer à l\'API:', documentData);

      const response = await fetch(`/api/documents/${documentId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(documentData),
      });

      console.log('📨 Statut de la réponse:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        console.log('❌ Erreur API:', errorData);
        throw new Error(errorData.error || 'Erreur lors de la modification du document');
      }

      const result = await response.json();
      console.log('✅ Réponse de succès:', result);

      toast({
        title: 'Succès',
        description: 'Document modifié avec succès !',
      });
      
      router.push(`/dashboard/documents/${documentId}`);
      
    } catch (error) {
      console.error('❌ Erreur lors de la modification:', error);
      toast({
        title: 'Erreur',
        description: error instanceof Error ? error.message : 'Erreur lors de la modification du document',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!session?.user?.isSystemAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <FileText className="h-16 w-16 text-gray-400 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Accès restreint</h2>
        <p className="text-gray-600 mb-4">Seuls les administrateurs peuvent modifier des documents.</p>
        <Button asChild>
          <Link href="/dashboard/documents">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour aux documents
          </Link>
        </Button>
      </div>
    );
  }

  const documentTypes = [
    { value: 'STATUTES', label: 'Statuts' },
    { value: 'REGULATION', label: 'Règlement' },
    { value: 'MEETING_MINUTES', label: 'Procès-verbal' },
    { value: 'CONVOCATION', label: 'Convocation' },
    { value: 'INVOICE', label: 'Facture' },
    { value: 'RECEIPT', label: 'Reçu' },
    { value: 'PHOTO', label: 'Photo' },
    { value: 'CORRESPONDENCE', label: 'Correspondance' },
    { value: 'OTHER', label: 'Autre' }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" asChild>
          <Link href={`/dashboard/documents/${documentId}`}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Modifier le document</h1>
          <p className="text-gray-600">Modifiez les informations du document</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Informations générales
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="title">Titre du document *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder="Ex: Règlement intérieur AmiTS 2001 - INPHB"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="Description du document..."
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="type">Type de document *</Label>
                    <Select value={formData.type} onValueChange={(value) => handleInputChange('type', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {documentTypes.map(type => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="category">Catégorie</Label>
                    <Input
                      id="category"
                      value={formData.category}
                      onChange={(e) => handleInputChange('category', e.target.value)}
                      placeholder="Ex: Administration, Finances..."
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="tags">Mots-clés (séparés par des virgules)</Label>
                  <Input
                    id="tags"
                    value={formData.tags}
                    onChange={(e) => handleInputChange('tags', e.target.value)}
                    placeholder="Ex: règlement, statuts, administration"
                  />
                  <p className="text-xs text-gray-500 mt-1">Utilisez des virgules pour séparer les mots-clés</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Date d'événement (optionnel)</CardTitle>
              </CardHeader>
              <CardContent>
                <div>
                  <Label htmlFor="eventDate">Date associée au document</Label>
                  <Input
                    id="eventDate"
                    type="date"
                    value={formData.eventDate}
                    onChange={(e) => handleInputChange('eventDate', e.target.value)}
                  />
                  <p className="text-xs text-gray-500 mt-1">Date d'un événement associé à ce document</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Visibilité</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="isPublic">Document public</Label>
                    <p className="text-xs text-gray-500">
                      Si activé, le document sera visible par tous les membres
                    </p>
                  </div>
                  <Switch
                    id="isPublic"
                    checked={formData.isPublic}
                    onCheckedChange={(checked) => handleInputChange('isPublic', checked)}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 space-y-4">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Modification en cours...
                    </div>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Sauvegarder les modifications
                    </>
                  )}
                </Button>
                
                <Button type="button" variant="outline" className="w-full" asChild>
                  <Link href={`/dashboard/documents/${documentId}`}>
                    Annuler
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
