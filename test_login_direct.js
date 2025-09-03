/**
 * Test direct de la connexion
 */

const axios = require('axios');

async function testLogin() {
    try {
        console.log('=== TEST DE CONNEXION ===');
        
        // Test avec différents identifiants
        const testCredentials = [
            { username: 'admin', password: 'admin123' },
            { username: 'admin', password: 'admin' },
            { username: 'test', password: 'test123' },
            { username: 'user', password: 'password' }
        ];

        for (const creds of testCredentials) {
            console.log(`\nTest avec: ${creds.username}/${creds.password}`);
            
            try {
                const response = await axios.post('http://localhost:3001/api/auth/login', creds, {
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });
                
                console.log('✅ Connexion réussie!');
                console.log('Response:', response.data);
                return; // Arrêter au premier succès
                
            } catch (error) {
                if (error.response) {
                    console.log(`❌ Status: ${error.response.status}`);
                    console.log(`Message: ${error.response.data.message}`);
                } else {
                    console.log(`❌ Erreur: ${error.message}`);
                }
            }
        }
        
        console.log('\n❌ Aucun identifiant valide trouvé');
        
    } catch (error) {
        console.error('Erreur générale:', error.message);
    }
}

testLogin();
