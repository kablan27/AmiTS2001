
'use client';

import React, { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Upload, Download, FileSpreadsheet, AlertTriangle, CheckCircle, XCircle, Info } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { ImportDataType, ImportResult } from '@/types/import';

interface ImportDialogProps {
  trigger?: React.ReactNode;
  onSuccess?: (result: ImportResult) => void;
}

interface ImportState {
  step: 'select' | 'upload' | 'validate' | 'process' | 'complete';
  type: ImportDataType | null;
  file: File | null;
  hasHeader: boolean;
  skipDuplicates: boolean;
  validation: any | null;
  processing: boolean;
  result: ImportResult | null;
}

export function ImportDialog({ trigger, onSuccess }: ImportDialogProps) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<ImportState>({
    step: 'select',
    type: null,
    file: null,
    hasHeader: true,
    skipDuplicates: true,
    validation: null,
    processing: false,
    result: null
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetState = () => {
    setState({
      step: 'select',
      type: null,
      file: null,
      hasHeader: true,
      skipDuplicates: true,
      validation: null,
      processing: false,
      result: null
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setState(prev => ({ ...prev, file }));
  };

  const downloadTemplate = async (type: ImportDataType) => {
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

      toast.success(`Template téléchargé avec succès (${(blob.size / 1024).toFixed(1)} KB)`);
    } catch (error) {
      console.error('Erreur téléchargement:', error);
      toast.error(`Erreur lors du téléchargement: ${error instanceof Error ? error.message : 'Erreur inconnue'}`);
    }
  };

  const handleUpload = async () => {
    if (!state.file || !state.type) return;

    setState(prev => ({ ...prev, processing: true }));

    try {
      const formData = new FormData();
      formData.append('file', state.file);
      formData.append('type', state.type);
      formData.append('hasHeader', state.hasHeader.toString());

      const response = await fetch('/api/import/upload', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Erreur lors de l\'upload');
      }

      setState(prev => ({
        ...prev,
        validation: result.data,
        step: 'validate',
        processing: false
      }));

    } catch (error: any) {
      console.error('Erreur upload:', error);
      toast.error(error.message || 'Erreur lors de l\'upload');
      setState(prev => ({ ...prev, processing: false }));
    }
  };

  const handleProcess = async () => {
    if (!state.validation || !state.type) return;

    setState(prev => ({ ...prev, processing: true }));

    try {
      const response = await fetch('/api/import/process', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: state.type,
          data: state.validation.validData || state.validation.preview, // Utiliser toutes les données validées
          skipDuplicates: state.skipDuplicates
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Erreur lors du traitement');
      }

      setState(prev => ({
        ...prev,
        result: result.result,
        step: 'complete',
        processing: false
      }));

      if (onSuccess) {
        onSuccess(result.result);
      }

      toast.success('Importation terminée avec succès');

    } catch (error: any) {
      console.error('Erreur traitement:', error);
      toast.error(error.message || 'Erreur lors du traitement');
      setState(prev => ({ ...prev, processing: false }));
    }
  };

  const getTypeLabel = (type: ImportDataType) => {
    switch (type) {
      case 'members': return 'Membres';
      case 'transactions': return 'Transactions';
      case 'events': return 'Événements';
      default: return type;
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      setOpen(isOpen);
      if (!isOpen) resetState();
    }}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Upload className="w-4 h-4 mr-2" />
            Importer Excel
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5" />
            Importation de données Excel
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Étape 1: Sélection du type */}
          {state.step === 'select' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Sélectionner le type de données</h3>
                <Tabs value={state.type || ''} onValueChange={(value) => setState(prev => ({ ...prev, type: value as ImportDataType }))}>
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="members">Membres</TabsTrigger>
                    <TabsTrigger value="transactions">Transactions</TabsTrigger>
                    <TabsTrigger value="events">Événements</TabsTrigger>
                  </TabsList>

                  <TabsContent value="members" className="space-y-4">
                    <Card>
                      <CardHeader>
                        <CardTitle>Importation des membres</CardTitle>
                        <CardDescription>
                          Importez une liste de membres de l'association avec leurs informations personnelles
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-2 mb-4">
                          <Button variant="outline" size="sm" onClick={() => downloadTemplate('members')}>
                            <Download className="w-4 h-4 mr-2" />
                            Télécharger le template
                          </Button>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Colonnes requises: Prénom*, Nom*, Email*<br/>
                          Colonnes optionnelles: Téléphone, Numéro Membre, Profession, etc.
                        </p>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="transactions" className="space-y-4">
                    <Card>
                      <CardHeader>
                        <CardTitle>Importation des transactions</CardTitle>
                        <CardDescription>
                          Importez les transactions financières (cotisations, dons, dépenses, etc.)
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-2 mb-4">
                          <Button variant="outline" size="sm" onClick={() => downloadTemplate('transactions')}>
                            <Download className="w-4 h-4 mr-2" />
                            Télécharger le template
                          </Button>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Colonnes requises: Type*, Montant*, Année Fiscale*<br/>
                          Colonnes optionnelles: Description, Email Membre, Mode de Paiement, etc.
                        </p>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="events" className="space-y-4">
                    <Card>
                      <CardHeader>
                        <CardTitle>Importation des événements</CardTitle>
                        <CardDescription>
                          Importez les événements et activités de l'association
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-2 mb-4">
                          <Button variant="outline" size="sm" onClick={() => downloadTemplate('events')}>
                            <Download className="w-4 h-4 mr-2" />
                            Télécharger le template
                          </Button>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Colonnes requises: Titre*, Description*, Type*, Date*, Lieu*, Organisateur*<br/>
                          Colonnes optionnelles: Date Fin, Participants Max, Prix, etc.
                        </p>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Configuration</h3>
                
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="hasHeader" 
                    checked={state.hasHeader}
                    onCheckedChange={(checked) => setState(prev => ({ ...prev, hasHeader: !!checked }))}
                  />
                  <Label htmlFor="hasHeader">Le fichier contient une ligne d'en-têtes</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="skipDuplicates" 
                    checked={state.skipDuplicates}
                    onCheckedChange={(checked) => setState(prev => ({ ...prev, skipDuplicates: !!checked }))}
                  />
                  <Label htmlFor="skipDuplicates">Ignorer les doublons</Label>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Sélectionner le fichier Excel</h3>
                
                <Input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileSelect}
                />

                {state.file && (
                  <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                    <FileSpreadsheet className="w-4 h-4" />
                    <span className="text-sm font-medium">{state.file.name}</span>
                    <Badge variant="secondary">{(state.file.size / 1024).toFixed(1)} KB</Badge>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Annuler
                </Button>
                <Button 
                  onClick={handleUpload}
                  disabled={!state.file || !state.type || state.processing}
                >
                  {state.processing ? 'Validation...' : 'Valider le fichier'}
                </Button>
              </div>
            </div>
          )}

          {/* Étape 2: Validation */}
          {state.step === 'validate' && state.validation && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">
                  Validation - {getTypeLabel(state.type!)}
                </h3>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setState(prev => ({ ...prev, step: 'select' }))}
                >
                  Retour
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="font-semibold">{state.validation.validRows}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Lignes valides</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-2">
                      <XCircle className="w-5 h-5 text-red-500" />
                      <span className="font-semibold">{state.validation.errors.length}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Erreurs</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-2">
                      <Info className="w-5 h-5 text-blue-500" />
                      <span className="font-semibold">{state.validation.totalRows}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Total lignes</p>
                  </CardContent>
                </Card>
              </div>

              {state.validation.errors.length > 0 && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="space-y-2">
                      <p className="font-semibold">Erreurs trouvées:</p>
                      <div className="max-h-40 overflow-y-auto space-y-1">
                        {state.validation.errors.slice(0, 10).map((error: any, index: number) => (
                          <div key={index} className="text-sm">
                            <Badge variant="destructive" className="mr-2">Ligne {error.row}</Badge>
                            {error.field}: {error.message}
                          </div>
                        ))}
                        {state.validation.errors.length > 10 && (
                          <p className="text-sm text-muted-foreground">
                            ... et {state.validation.errors.length - 10} autres erreurs
                          </p>
                        )}
                      </div>
                    </div>
                  </AlertDescription>
                </Alert>
              )}

              {state.validation.preview.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-3">Aperçu des données (5 premières lignes)</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm border">
                      <thead>
                        <tr className="bg-muted">
                          {Object.keys(state.validation.preview[0]).map((key, index) => (
                            <th key={index} className="border p-2 text-left font-medium">
                              {key}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {state.validation.preview.map((row: any, index: number) => (
                          <tr key={index} className={index % 2 === 0 ? 'bg-muted/50' : ''}>
                            {Object.values(row).map((value: any, cellIndex) => (
                              <td key={cellIndex} className="border p-2">
                                {String(value || '')}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setState(prev => ({ ...prev, step: 'select' }))}>
                  Retour
                </Button>
                <Button 
                  onClick={handleProcess}
                  disabled={state.validation.errors.length > 0 || state.processing}
                >
                  {state.processing ? 'Importation...' : 'Importer les données'}
                </Button>
              </div>
            </div>
          )}

          {/* Étape 3: Traitement en cours */}
          {state.step === 'process' && (
            <div className="space-y-6 text-center">
              <div className="flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
              <div>
                <h3 className="text-lg font-semibold">Importation en cours...</h3>
                <p className="text-muted-foreground">Traitement des données, veuillez patienter.</p>
              </div>
            </div>
          )}

          {/* Étape 4: Résultat */}
          {state.step === 'complete' && state.result && (
            <div className="space-y-6">
              <div className="text-center">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold">Importation terminée</h3>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      <span className="font-semibold text-lg">{state.result.success}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Importés</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-2">
                      <XCircle className="w-5 h-5 text-red-500" />
                      <span className="font-semibold text-lg">{state.result.errors}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Erreurs</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-yellow-500" />
                      <span className="font-semibold text-lg">{state.result.warnings}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Avertissements</p>
                  </CardContent>
                </Card>
              </div>

              {state.result.messages.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-3">Détails de l'importation</h4>
                  <div className="max-h-60 overflow-y-auto space-y-1">
                    {state.result.messages.map((message, index) => (
                      <div key={index} className="text-sm p-2 bg-muted rounded">
                        {message}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Fermer
                </Button>
                <Button onClick={resetState}>
                  Nouvelle importation
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
