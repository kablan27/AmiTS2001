
import dotenv from 'dotenv'

// Charger les variables d'environnement
dotenv.config({ path: '.env.local' })

async function testEventsAPI() {
  const BASE_URL = 'http://localhost:3000'

  console.log('🧪 Test des API d\'événements...\n')

  try {
    // 1. Test GET /api/events - Récupérer tous les événements
    console.log('1️⃣ Test GET /api/events')
    const getEventsResponse = await fetch(`${BASE_URL}/api/events`)
    
    console.log(`   Status: ${getEventsResponse.status}`)
    
    if (getEventsResponse.ok) {
      const eventsData = await getEventsResponse.json()
      console.log(`   ✅ Succès - ${eventsData.events?.length || 0} événements trouvés`)
      
      if (eventsData.events && eventsData.events.length > 0) {
        const firstEvent = eventsData.events[0]
        console.log(`   📋 Premier événement:`)
        console.log(`      - ID: ${firstEvent.id}`)
        console.log(`      - Titre: ${firstEvent.title}`)
        console.log(`      - Type: ${firstEvent.type}`)
        console.log(`      - Statut: ${firstEvent.status}`)
        
        // 2. Test GET /api/events/[id] - Récupérer un événement spécifique
        console.log(`\n2️⃣ Test GET /api/events/${firstEvent.id}`)
        const getEventResponse = await fetch(`${BASE_URL}/api/events/${firstEvent.id}`)
        
        console.log(`   Status: ${getEventResponse.status}`)
        
        if (getEventResponse.ok) {
          const eventData = await getEventResponse.json()
          console.log(`   ✅ Succès - Événement "${eventData.event.title}" récupéré`)
          console.log(`   📋 Détails:`)
          console.log(`      - Description: ${eventData.event.description}`)
          console.log(`      - Lieu: ${eventData.event.location}`)
          console.log(`      - Organisateur: ${eventData.event.organizer}`)
          console.log(`      - Prix: ${eventData.event.price} FCFA`)
          console.log(`      - Inscription requise: ${eventData.event.registrationRequired}`)
        } else {
          const errorData = await getEventResponse.json()
          console.log(`   ❌ Erreur: ${errorData.message || getEventResponse.statusText}`)
        }
        
        // 3. Test PUT /api/events/[id] - Modifier un événement (simulation sans auth)
        console.log(`\n3️⃣ Test PUT /api/events/${firstEvent.id} (sans authentification)`)
        const updateEventResponse = await fetch(`${BASE_URL}/api/events/${firstEvent.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title: firstEvent.title + ' (TEST)',
            description: firstEvent.description,
            location: firstEvent.location,
            address: firstEvent.address || 'Adresse test',
            organizer: firstEvent.organizer
          })
        })
        
        console.log(`   Status: ${updateEventResponse.status}`)
        
        if (updateEventResponse.status === 401) {
          console.log(`   ✅ Succès - Non autorisé (comportement attendu sans authentification)`)
        } else if (updateEventResponse.ok) {
          console.log(`   ⚠️  Succès inattendu - La modification a réussi sans authentification`)
        } else {
          const errorData = await updateEventResponse.json()
          console.log(`   ❌ Erreur: ${errorData.message || updateEventResponse.statusText}`)
        }
        
        // 4. Test DELETE /api/events/[id] - Supprimer un événement (simulation sans auth)
        console.log(`\n4️⃣ Test DELETE /api/events/${firstEvent.id} (sans authentification)`)
        const deleteEventResponse = await fetch(`${BASE_URL}/api/events/${firstEvent.id}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          }
        })
        
        console.log(`   Status: ${deleteEventResponse.status}`)
        
        if (deleteEventResponse.status === 401) {
          console.log(`   ✅ Succès - Non autorisé (comportement attendu sans authentification)`)
        } else if (deleteEventResponse.ok) {
          console.log(`   ⚠️  Succès inattendu - La suppression a réussi sans authentification`)
        } else {
          const errorData = await deleteEventResponse.json()
          console.log(`   ❌ Erreur: ${errorData.message || deleteEventResponse.statusText}`)
        }
        
      } else {
        console.log('   ⚠️  Aucun événement en base de données pour tester les API individuelles')
      }
    } else {
      const errorData = await getEventsResponse.json()
      console.log(`   ❌ Erreur: ${errorData.message || getEventsResponse.statusText}`)
    }
    
    // 5. Test POST /api/events - Créer un événement (simulation sans auth)
    console.log(`\n5️⃣ Test POST /api/events (sans authentification)`)
    const createEventResponse = await fetch(`${BASE_URL}/api/events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: 'Événement de Test API',
        description: 'Description de test pour l\'API',
        date: '2024-12-31',
        time: '10:00',
        location: 'Lieu de test',
        address: 'Adresse de test',
        type: 'OTHER',
        organizer: 'Test Organizer',
        createdBy: 'API Test'
      })
    })
    
    console.log(`   Status: ${createEventResponse.status}`)
    
    if (createEventResponse.status === 403 || createEventResponse.status === 401) {
      console.log(`   ✅ Succès - Non autorisé (comportement attendu sans authentification)`)
    } else if (createEventResponse.ok) {
      const newEventData = await createEventResponse.json()
      console.log(`   ⚠️  Succès inattendu - Événement créé: ${newEventData.id}`)
    } else {
      const errorData = await createEventResponse.json()
      console.log(`   ❌ Erreur: ${errorData.message || createEventResponse.statusText}`)
    }
    
    console.log('\n🎉 Tests des API d\'événements terminés !')
    
  } catch (error) {
    console.error('❌ Erreur lors des tests:', error)
  }
}

// Exécuter les tests si le serveur est disponible
async function runTests() {
  try {
    console.log('🔄 Vérification de la disponibilité du serveur...')
    const healthCheck = await fetch('http://localhost:3000/api/auth/providers')
    
    if (healthCheck.ok) {
      console.log('✅ Serveur disponible, démarrage des tests\n')
      await testEventsAPI()
    } else {
      console.log('❌ Serveur non disponible (Code: ' + healthCheck.status + ')')
      console.log('💡 Assurez-vous que le serveur Next.js fonctionne sur le port 3000')
    }
  } catch (error) {
    console.log('❌ Impossible de joindre le serveur')
    console.log('💡 Démarrez le serveur avec: yarn dev')
  }
}

runTests()
