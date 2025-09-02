
'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { toast } from 'react-hot-toast';
import { Plus, Loader2, FileText } from 'lucide-react';

interface GenerateReportDialogProps {
  onReportGenerated: () => void;
}

export default function GenerateReportDialog({ onReportGenerated }: GenerateReportDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [reportType, setReportType] = useState<string>('');
  const [period, setPeriod] = useState<string>('');

  const handleGenerate = async () => {
    if (!reportType || !period) {
      toast.error('Veuillez sélectionner le type et la période');
      return;
    }

    setIsGenerating(true);

    try {
      const response = await fetch('/api/treasury/reports/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: reportType,
          period: period,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Erreur lors de la génération');
      }

      const result = await response.json();
      
      toast.success(`Rapport "${result.report.title}" généré avec succès`);
      setIsOpen(false);
      setReportType('');
      setPeriod('');
      onReportGenerated();
      
    } catch (error: any) {
      console.error('Erreur lors de la génération:', error);
      toast.error(error.message || 'Erreur lors de la génération du rapport');
    } finally {
      setIsGenerating(false);
    }
  };

  const getCurrentMonthPeriod = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  };

  const getCurrentQuarterPeriod = () => {
    const now = new Date();
    const quarter = Math.ceil((now.getMonth() + 1) / 3);
    return `${now.getFullYear()}-Q${quarter}`;
  };

  const getCurrentYear = () => {
    return new Date().getFullYear().toString();
  };

  const renderPeriodInput = () => {
    if (reportType === 'MONTHLY') {
      return (
        <div className="space-y-2">
          <Label htmlFor="period">Mois (AAAA-MM)</Label>
          <Input
            id="period"
            type="month"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            placeholder={getCurrentMonthPeriod()}
          />
        </div>
      );
    } else if (reportType === 'QUARTERLY') {
      const currentYear = new Date().getFullYear();
      return (
        <div className="space-y-2">
          <Label htmlFor="period">Trimestre</Label>
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger>
              <SelectValue placeholder="Sélectionnez un trimestre" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={`${currentYear}-Q1`}>{currentYear} - Q1 (Jan-Mar)</SelectItem>
              <SelectItem value={`${currentYear}-Q2`}>{currentYear} - Q2 (Avr-Juin)</SelectItem>
              <SelectItem value={`${currentYear}-Q3`}>{currentYear} - Q3 (Juil-Sep)</SelectItem>
              <SelectItem value={`${currentYear}-Q4`}>{currentYear} - Q4 (Oct-Déc)</SelectItem>
              <SelectItem value={`${currentYear - 1}-Q1`}>{currentYear - 1} - Q1 (Jan-Mar)</SelectItem>
              <SelectItem value={`${currentYear - 1}-Q2`}>{currentYear - 1} - Q2 (Avr-Juin)</SelectItem>
              <SelectItem value={`${currentYear - 1}-Q3`}>{currentYear - 1} - Q3 (Juil-Sep)</SelectItem>
              <SelectItem value={`${currentYear - 1}-Q4`}>{currentYear - 1} - Q4 (Oct-Déc)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      );
    } else if (reportType === 'ANNUAL') {
      return (
        <div className="space-y-2">
          <Label htmlFor="period">Année</Label>
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger>
              <SelectValue placeholder="Sélectionnez une année" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={getCurrentYear()}>{getCurrentYear()}</SelectItem>
              <SelectItem value={(parseInt(getCurrentYear()) - 1).toString()}>
                {parseInt(getCurrentYear()) - 1}
              </SelectItem>
              <SelectItem value={(parseInt(getCurrentYear()) - 2).toString()}>
                {parseInt(getCurrentYear()) - 2}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      );
    }
    return null;
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          Générer un rapport
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <FileText className="h-5 w-5 mr-2" />
            Générer un nouveau rapport
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="reportType">Type de rapport</Label>
            <Select value={reportType} onValueChange={setReportType}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionnez le type de rapport" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="MONTHLY">Rapport Mensuel</SelectItem>
                <SelectItem value="QUARTERLY">Rapport Trimestriel</SelectItem>
                <SelectItem value="ANNUAL">Rapport Annuel</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {renderPeriodInput()}

          <div className="flex justify-end space-x-2">
            <Button 
              variant="outline" 
              onClick={() => setIsOpen(false)}
              disabled={isGenerating}
            >
              Annuler
            </Button>
            <Button 
              onClick={handleGenerate}
              disabled={isGenerating || !reportType || !period}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Génération...
                </>
              ) : (
                <>
                  <FileText className="h-4 w-4 mr-2" />
                  Générer
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
