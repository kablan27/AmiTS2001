
import dotenv from 'dotenv'

// Charger les variables d'environnement
dotenv.config({ path: '.env.local' })

async function testEventEdit() {
  const BASE_URL = 'http://localhost:3000'
  
  console.log('🧪 Test de modification d\'événement...\n')

  try {
    // 1. D'abord récupérer un événement existant
    console.log('1️⃣ Récupération d\'un événement existant...')
    const getEventsResponse = await fetch(`${BASE_URL}/api/events`)
    
    if (!getEventsResponse.ok) {
      console.log('❌ Impossible de récupérer les événements (pas d\'authentification)')
      return
    }
    
    const eventsData = await getEventsResponse.json()
    
    if (!eventsData.events || eventsData.events.length === 0) {
      console.log('❌ Aucun événement trouvé pour les tests')
      return
    }
    
    const testEvent = eventsData.events[0]
    console.log(`✅ Événement trouvé: "${testEvent.title}" (ID: ${testEvent.id})`)
    
    // 2. Tenter de modifier l'événement SANS authentification
    console.log('\n2️⃣ Test de modification SANS authentification...')
    
    const updateData = {
      title: testEvent.title + ' (MODIFIÉ)',
      description: testEvent.description || 'Description modifiée',
      longDescription: testEvent.longDescription || 'Description longue modifiée',
      date: testEvent.date || '2024-12-31T10:00:00.000Z',
      endDate: testEvent.endDate || null,
      location: testEvent.location || 'Lieu modifié',
      address: testEvent.address || 'Adresse modifiée',
      type: testEvent.type || 'OTHER',
      status: testEvent.status || 'UPCOMING',
      maxParticipants: testEvent.maxParticipants || null,
      organizer: testEvent.organizer || 'Organisateur modifié',
      organizerContact: testEvent.organizerContact || null,
      price: testEvent.price || 0,
      registrationRequired: testEvent.registrationRequired ?? true,
      registrationDeadline: testEvent.registrationDeadline || null,
      agenda: testEvent.agenda || [],
      requirements: testEvent.requirements || [],
    }
    
    console.log('📤 Données à envoyer:')
    console.log('   - Title:', updateData.title)
    console.log('   - Description:', updateData.description.substring(0, 50) + '...')
    console.log('   - Date:', updateData.date)
    console.log('   - Location:', updateData.location)
    console.log('   - Type:', updateData.type)
    console.log('   - Status:', updateData.status)
    console.log('   - Organizer:', updateData.organizer)
    
    const putResponse = await fetch(`${BASE_URL}/api/events/${testEvent.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData)
    })
    
    console.log(`\n📨 Réponse PUT Status: ${putResponse.status}`)
    
    if (putResponse.status === 403) {
      console.log('✅ Comportement attendu - Non autorisé sans authentification')
    } else if (putResponse.status === 401) {
      console.log('✅ Comportement attendu - Non authentifié')  
    } else {
      const responseText = await putResponse.text()
      console.log('🔍 Réponse complète:', responseText)
      
      try {
        const responseData = JSON.parse(responseText)
        if (putResponse.ok) {
          console.log('⚠️ Modification réussie sans authentification (inattendu)')
          console.log('   - Message:', responseData.message)
        } else {
          console.log('❌ Erreur:', responseData.message || 'Erreur inconnue')
        }
      } catch (parseError) {
        console.log('❌ Erreur de parsing de la réponse:', parseError)
        console.log('📄 Réponse brute:', responseText)
      }
    }
    
    // 3. Vérifier la structure attendue
    console.log('\n3️⃣ Vérification de la structure des données...')
    console.log('📋 Champs requis pour Event:')
    console.log('   - title:', typeof updateData.title, '✅')
    console.log('   - description:', typeof updateData.description, '✅')
    console.log('   - date:', typeof updateData.date, updateData.date ? '✅' : '❌')
    console.log('   - location:', typeof updateData.location, '✅')
    console.log('   - address:', typeof updateData.address, '✅') 
    console.log('   - type:', updateData.type, '✅')
    console.log('   - status:', updateData.status, '✅')
    console.log('   - organizer:', typeof updateData.organizer, '✅')
    console.log('   - price:', typeof updateData.price, '✅')
    
    console.log('\n🎯 Simulation de l\'authentification correcte nécessaire...')
    console.log('💡 Pour tester avec authentification:')
    console.log('   1. Se connecter sur l\'interface avec kablan28@gmail.com')
    console.log('   2. Utiliser les boutons "Modifier" dans l\'interface')
    console.log('   3. Vérifier les logs de la console du navigateur')
    
  } catch (error) {
    console.error('❌ Erreur lors des tests:', error)
  }
}

// Exécuter le test
testEventEdit()
