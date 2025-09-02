
'use client';

import React from 'react';
import { useSession } from 'next-auth/react';
import { redirect } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ImportDialog } from '@/components/import/ImportDialog';
import { 
  FileSpreadsheet, 
  Users, 
  CreditCard, 
  Calendar, 
  Download,
  Upload,
  AlertCircle,
  CheckCircle,
  Info
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function ImportPage() {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return <div className="flex items-center justify-center h-screen">Chargement...</div>;
  }

  if (!session || !session.user?.role || !['ADMIN', 'SYSTEM_ADMIN'].includes(session.user.role)) {
    redirect('/dashboard');
  }

  const importTypes = [
    {
      type: 'members' as const,
      icon: Users,
      title: 'Membres',
      description: 'Importez des membres avec leurs informations personnelles',
      fields: ['Prénom*', 'Nom*', 'Email*', 'Téléphone', 'Numéro Membre', 'Profession', 'Entreprise'],
      color: 'bg-blue-500'
    },
    {
      type: 'transactions' as const,
      icon: CreditCard,
      title: 'Transactions',
      description: 'Importez les transactions financières et cotisations',
      fields: ['Type*', 'Montant*', 'Email Membre', 'Mode Paiement', 'Date Transaction', 'Année Fiscale*'],
      color: 'bg-green-500'
    },
    {
      type: 'events' as const,
      icon: Calendar,
      title: 'Événements',
      description: 'Importez les événements et activités de l\'association',
      fields: ['Titre*', 'Description*', 'Type*', 'Date*', 'Lieu*', 'Organisateur*'],
      color: 'bg-purple-500'
    }
  ];

  const downloadTemplate = async (type: string) => {
    try {
      const response = await fetch(`/api/import/templates?type=${type}`);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Erreur inconnue' }));
        throw new Error(errorData.message || `Erreur HTTP ${response.status}`);
      }

      // Vérifier le type de contenu
      const contentType = response.headers.get('content-type');
      if (!contentType?.includes('spreadsheetml.sheet')) {
        throw new Error('Le fichier reçu n\'est pas un fichier Excel valide');
      }

      const blob = await response.blob();
      
      // Vérifier la taille du blob
      if (blob.size === 0) {
        throw new Error('Le template téléchargé est vide');
      }

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `template_${type}.xlsx`;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      // Afficher un message de succès
      console.log(`Template ${type} téléchargé avec succès (${(blob.size / 1024).toFixed(1)} KB)`);
    } catch (error) {
      console.error('Erreur téléchargement:', error);
      alert(`Erreur lors du téléchargement du template: ${error instanceof Error ? error.message : 'Erreur inconnue'}`);
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-8 max-w-7xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Importation de données</h1>
          <p className="text-muted-foreground mt-2">
            Importez des données depuis des fichiers Excel (.xlsx, .xls)
          </p>
        </div>
        
        <ImportDialog 
          trigger={
            <Button size="lg">
              <Upload className="w-4 h-4 mr-2" />
              Nouvelle importation
            </Button>
          }
        />
      </div>

      {/* Instructions générales */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          <div className="space-y-2">
            <p className="font-semibold">Instructions d'importation:</p>
            <ul className="text-sm space-y-1 ml-4">
              <li>• Téléchargez le template correspondant à vos données</li>
              <li>• Remplissez le template avec vos données (respectez les colonnes obligatoires*)</li>
              <li>• Sauvegardez le fichier au format Excel (.xlsx ou .xls)</li>
              <li>• Utilisez le bouton "Nouvelle importation" pour débuter le processus</li>
            </ul>
          </div>
        </AlertDescription>
      </Alert>

      {/* Types d'importation disponibles */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {importTypes.map((importType) => {
          const IconComponent = importType.icon;
          
          return (
            <Card key={importType.type} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg ${importType.color} flex items-center justify-center`}>
                    <IconComponent className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{importType.title}</CardTitle>
                    <CardDescription className="text-sm">
                      {importType.description}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-2">Champs disponibles:</p>
                  <div className="flex flex-wrap gap-1">
                    {importType.fields.map((field) => (
                      <Badge 
                        key={field} 
                        variant={field.includes('*') ? 'default' : 'secondary'}
                        className="text-xs"
                      >
                        {field}
                      </Badge>
                    ))}
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={() => downloadTemplate(importType.type)}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Template
                  </Button>
                  
                  <ImportDialog 
                    trigger={
                      <Button size="sm" className="flex-1">
                        <Upload className="w-4 h-4 mr-2" />
                        Importer
                      </Button>
                    }
                  />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Conseils et bonnes pratiques */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            Conseils et bonnes pratiques
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-2 text-green-600">✓ À faire</h4>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li>• Vérifier que tous les champs obligatoires sont remplis</li>
                <li>• Utiliser le format de date DD/MM/YYYY</li>
                <li>• Vérifier l'orthographe des emails</li>
                <li>• Tester avec un petit échantillon d'abord</li>
                <li>• Sauvegarder vos données avant import</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-2 text-red-600">✗ À éviter</h4>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li>• Modifier la structure du template</li>
                <li>• Laisser des cellules vides pour les champs obligatoires</li>
                <li>• Utiliser des caractères spéciaux dans les emails</li>
                <li>• Importer des fichiers trop volumineux (&gt;10MB)</li>
                <li>• Mélanger différents types de données</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Formats supportés */}
      <Card>
        <CardHeader>
          <CardTitle>Formats de données supportés</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <h4 className="font-medium mb-2">Types de transactions</h4>
              <div className="text-sm text-muted-foreground space-y-1">
                <div>ADHESION_COTISATION</div>
                <div>QUARTERLY_COTISATION</div>
                <div>EXCEPTIONAL_COTISATION</div>
                <div>DONATION</div>
                <div>EXPENSE</div>
                <div>FINANCIAL_AID</div>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">Statuts de membre</h4>
              <div className="text-sm text-muted-foreground space-y-1">
                <div>ADHERENT</div>
                <div>ACTIVE</div>
                <div>HONORARY</div>
                <div>FOUNDER</div>
                <div>SAGE_COMMITTEE</div>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">Types d'événement</h4>
              <div className="text-sm text-muted-foreground space-y-1">
                <div>MEETING</div>
                <div>NETWORKING</div>
                <div>TRAINING</div>
                <div>SPORT</div>
                <div>SOLIDARITY</div>
                <div>WEDDING</div>
                <div>DEATH</div>
                <div>FESTIVE</div>
                <div>OTHER</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
