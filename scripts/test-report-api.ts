
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function testReportAPI() {
  try {
    console.log('=== Test de l\'API de génération de rapports ===\n');

    const baseURL = 'http://localhost:3000';
    
    // Test de l'API de génération de rapport
    console.log('Test de génération d\'un rapport mensuel via API...');
    
    const response = await fetch(`${baseURL}/api/treasury/reports/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Simuler une session d'authentification (en réalité, cela viendrait des cookies)
      },
      body: JSON.stringify({
        type: 'MONTHLY',
        period: '2024-11'
      }),
    });

    console.log(`Statut de la réponse: ${response.status}`);
    
    if (response.ok) {
      const result = await response.json();
      console.log('\n✅ Rapport généré avec succès via API !');
      console.log('Détails du rapport:');
      console.log(`- ID: ${result.report.id}`);
      console.log(`- Titre: ${result.report.title}`);
      console.log(`- Type: ${result.report.type}`);
      console.log(`- Période: ${result.report.period}`);
      console.log(`- Généré par: ${result.report.generatedBy}`);
      console.log('\nStatistiques:');
      console.log(`- Revenus: ${result.report.summary.income.toLocaleString()} FCFA`);
      console.log(`- Dépenses: ${result.report.summary.expenses.toLocaleString()} FCFA`);
      console.log(`- Solde: ${result.report.summary.balance.toLocaleString()} FCFA`);
      console.log(`- Transactions: ${result.report.summary.transactions}`);
    } else {
      const error = await response.json();
      console.log('\n❌ Erreur lors de la génération du rapport:');
      console.log(`- Code d'erreur: ${response.status}`);
      console.log(`- Message: ${error.error || 'Erreur inconnue'}`);
      
      if (response.status === 401) {
        console.log('\n📝 Note: L\'erreur 401 indique un problème d\'authentification.');
        console.log('Dans l\'interface utilisateur, l\'utilisateur serait authentifié.');
      }
    }

    // Test avec différents types de rapports
    const testCases = [
      { type: 'QUARTERLY', period: '2024-Q4' },
      { type: 'ANNUAL', period: '2024' }
    ];

    for (const testCase of testCases) {
      console.log(`\nTest ${testCase.type} pour ${testCase.period}...`);
      
      const testResponse = await fetch(`${baseURL}/api/treasury/reports/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(testCase),
      });

      console.log(`Statut: ${testResponse.status}`);
      
      if (testResponse.ok) {
        const testResult = await testResponse.json();
        console.log(`✅ Rapport ${testCase.type} généré - Solde: ${testResult.report.summary.balance.toLocaleString()} FCFA`);
      } else {
        const testError = await testResponse.json();
        console.log(`❌ Erreur: ${testError.error}`);
      }
    }

  } catch (error) {
    console.error('❌ Erreur lors du test de l\'API:', error);
  }
}

testReportAPI();
